import math
import json
import logging
from typing import Dict, Any, List, Optional
import numpy as np
import scipy.stats as stats
from sqlalchemy.orm import Session
from datetime import date, timedelta

from backend.app.models.entities import (
    Store, Product, InventorySnapshot, DailyDemand,
    Forecast, InventoryRecommendation
)

logger = logging.getLogger(__name__)

class InventoryOptimizer:
    """
    Computes statistically rigorous inventory replenishment recommendations:
    - Demand during lead time (DDLT) from point forecasts
    - Statistical Safety Stock (SS) based on target cycle service level
    - Reorder Point (ROP) = DDLT + SS
    - Suggested replenishment quantities with Pack Size and MOQ rounding
    - Multi-factor inventory risk classification
    - Transparent plain-English explanation engine
    """

    @staticmethod
    def calculate_safety_stock(
        service_level: float,
        daily_demand_std: float,
        lead_time_days: int,
        daily_demand_mean: float = 0.0,
        lead_time_std: float = 0.0
    ) -> float:
        z_score = float(stats.norm.ppf(service_level))
        if lead_time_std > 0 and daily_demand_mean > 0:
            # Combined demand & lead-time variability formula
            var_term = (lead_time_days * (daily_demand_std ** 2)) + ((daily_demand_mean ** 2) * (lead_time_std ** 2))
            ss = z_score * math.sqrt(max(0.0, var_term))
        else:
            # Constant lead-time formula
            ss = z_score * daily_demand_std * math.sqrt(lead_time_days)
        return max(0.0, round(ss, 2))

    @classmethod
    def evaluate_item_inventory(
        cls,
        db: Session,
        store_id: int,
        product_id: int,
        service_level: float = 0.95
    ) -> Optional[InventoryRecommendation]:
        product = db.query(Product).filter(Product.product_id == product_id).first()
        store = db.query(Store).filter(Store.store_id == store_id).first()
        if not product or not store:
            return None

        # 1. Fetch latest inventory snapshot
        latest_snapshot = db.query(InventorySnapshot).filter(
            InventorySnapshot.store_id == store_id,
            InventorySnapshot.product_id == product_id
        ).order_by(InventorySnapshot.snapshot_date.desc()).first()

        on_hand = latest_snapshot.on_hand_stock if latest_snapshot else 0
        on_order = latest_snapshot.on_order_stock if latest_snapshot else 0
        allocated = latest_snapshot.allocated_stock if latest_snapshot else 0
        backorders = latest_snapshot.backorder_units if latest_snapshot else 0

        # Inventory Position = On-Hand + On-Order - Backorders
        inventory_position = on_hand + on_order - backorders

        lead_time = max(1, product.lead_time_days)

        # 2. Fetch daily demand forecasts over lead-time horizon
        forecast_records = db.query(Forecast).filter(
            Forecast.store_id == store_id,
            Forecast.product_id == product_id
        ).order_by(Forecast.forecast_date.asc()).limit(lead_time).all()

        if forecast_records:
            ddlt = float(sum(f.predicted_demand for f in forecast_records))
        else:
            # Fallback to rolling average of past demand if forecasts not yet generated
            past_demand = db.query(DailyDemand).filter(
                DailyDemand.store_id == store_id,
                DailyDemand.product_id == product_id
            ).order_by(DailyDemand.demand_date.desc()).limit(28).all()
            avg_daily = float(np.mean([d.net_units for d in past_demand])) if past_demand else 5.0
            ddlt = float(avg_daily * lead_time)

        # 3. Calculate historical demand variability (standard deviation)
        past_demand_recs = db.query(DailyDemand).filter(
            DailyDemand.store_id == store_id,
            DailyDemand.product_id == product_id
        ).order_by(DailyDemand.demand_date.desc()).limit(60).all()

        demand_series = [r.net_units for r in past_demand_recs] if past_demand_recs else [1.0]
        daily_std = float(np.std(demand_series)) if len(demand_series) > 1 else 1.0
        daily_mean = float(np.mean(demand_series)) if demand_series else 1.0

        # 4. Statistical Safety Stock and Reorder Point
        safety_stock = cls.calculate_safety_stock(
            service_level=service_level,
            daily_demand_std=daily_std,
            lead_time_days=lead_time,
            daily_demand_mean=daily_mean,
            lead_time_std=1.0  # Conservative 1-day lead-time variability buffer
        )

        reorder_point = round(ddlt + safety_stock, 2)

        # 5. Target stock level S (Order-Up-To Level for periodic review)
        # S = DDLT (over review period + lead time) + SS
        review_period_days = 7
        target_stock_level = round(ddlt * ((lead_time + review_period_days) / lead_time) + safety_stock, 2)

        # 6. Suggested Replenishment Quantity calculation
        suggested_qty = 0
        days_of_supply = round(on_hand / max(0.1, daily_mean), 1)

        # 7. Risk Classification
        if on_hand <= 0 or (days_of_supply < lead_time and inventory_position < safety_stock):
            risk_level = "Critical Stockout Risk"
        elif inventory_position <= reorder_point:
            risk_level = "Low Stock"
        elif days_of_supply > 60 or inventory_position > (target_stock_level * 1.8):
            risk_level = "Excess Inventory"
        else:
            risk_level = "Healthy Inventory"

        # If position is at or below ROP, trigger order
        if inventory_position <= reorder_point:
            net_need = max(0.0, target_stock_level - inventory_position)
            # Enforce pack size
            pack_size = max(1, product.pack_size)
            packs = math.ceil(net_need / pack_size)
            pack_adjusted = packs * pack_size
            # Enforce MOQ
            suggested_qty = max(product.min_order_qty, pack_adjusted)

        # 8. Construct Transparent Human-Readable Explanation
        z_val = round(float(stats.norm.ppf(service_level)), 2)
        if risk_level == "Critical Stockout Risk":
            explanation = (
                f"CRITICAL: On-hand inventory ({on_hand} units) covers only {days_of_supply} days, "
                f"which is less than supplier lead time ({lead_time} days). Demand during lead time is {round(ddlt, 1)} units. "
                f"An immediate expedited order of {suggested_qty} units is strongly advised to avert stockouts."
            )
        elif risk_level == "Low Stock":
            explanation = (
                f"Inventory position ({inventory_position} units: {on_hand} on-hand + {on_order} on-order) "
                f"has breached the Reorder Point ({round(reorder_point, 1)} units). With {round(ddlt, 1)} units expected over "
                f"{lead_time} days lead time and {round(safety_stock, 1)} units safety stock (at {int(service_level*100)}% service level, Z={z_val}), "
                f"reordering {suggested_qty} units (adjusted for pack size {product.pack_size} and MOQ {product.min_order_qty}) is recommended."
            )
        elif risk_level == "Excess Inventory":
            surplus_units = int(inventory_position - target_stock_level)
            explanation = (
                f"EXCESS: Inventory position of {inventory_position} units provides {days_of_supply} days of supply "
                f"(healthy target is ~{round(target_stock_level, 0)} units). Approximately {max(0, surplus_units)} units are idle surplus, "
                f"incurring holding costs. Consider holding replenishment or reallocating to stores experiencing stockouts."
            )
        else:
            explanation = (
                f"HEALTHY: Current position ({inventory_position} units) is operating comfortably above the Reorder Point ({round(reorder_point, 1)} units) "
                f"with {days_of_supply} days of forward supply. No procurement action required."
            )

        calc_details = {
            "service_level": service_level,
            "z_score": z_val,
            "daily_demand_mean": round(daily_mean, 2),
            "daily_demand_std": round(daily_std, 2),
            "lead_time_days": lead_time,
            "lead_time_demand": round(ddlt, 2),
            "safety_stock": round(safety_stock, 2),
            "reorder_point": round(reorder_point, 2),
            "target_stock_level": round(target_stock_level, 2),
            "inventory_position": inventory_position,
            "days_of_supply": days_of_supply,
            "pack_size": product.pack_size,
            "min_order_qty": product.min_order_qty
        }

        rec = InventoryRecommendation(
            store_id=store_id,
            product_id=product_id,
            run_date=date.today(),
            on_hand_stock=on_hand,
            inventory_position=inventory_position,
            forecasted_lead_demand=round(ddlt, 2),
            safety_stock=round(safety_stock, 2),
            reorder_point=round(reorder_point, 2),
            suggested_order_qty=suggested_qty,
            risk_level=risk_level,
            explanation_text=explanation,
            calculation_details_json=json.dumps(calc_details),
            status="Pending Approval"
        )
        return rec

    @classmethod
    def optimize_all_inventory(cls, db: Session, service_level: float = 0.95) -> List[InventoryRecommendation]:
        """
        Runs inventory optimization across all active stores and products,
        persisting recommendations to the database.
        """
        stores = db.query(Store).filter(Store.is_active == True).all()
        products = db.query(Product).all()

        # Clear existing pending recommendations
        db.query(InventoryRecommendation).delete()

        recommendations = []
        for s in stores:
            for p in products:
                rec = cls.evaluate_item_inventory(db, s.store_id, p.product_id, service_level=service_level)
                if rec:
                    recommendations.append(rec)
                    db.add(rec)

        db.commit()
        logger.info(f"Generated {len(recommendations)} inventory recommendations.")
        return recommendations
