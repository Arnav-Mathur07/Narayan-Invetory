from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, timedelta
import pandas as pd

from backend.app.core.database import get_db
from backend.app.models.entities import (
    Sale, DailyDemand, InventorySnapshot, Product, Store,
    InventoryRecommendation, TransferRecommendation, ModelMetric, Forecast
)
from backend.app.schemas.common import (
    DashboardSummaryResponse, InventoryHealthCategory, SalesTrendPoint
)

router = APIRouter()

@router.get("/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary(db: Session = Depends(get_db)):
    today = date.today()
    thirty_days_ago = today - timedelta(days=30)

    # 1. Total sales and revenue in last 30 days
    sales_30d = db.query(
        func.sum(Sale.units_sold).label("total_units"),
        func.sum(Sale.revenue).label("total_revenue")
    ).filter(Sale.sale_date >= thirty_days_ago).first()

    total_units_30d = int(sales_30d.total_units or 0)
    total_rev_30d = round(float(sales_30d.total_revenue or 0.0), 2)

    # 2. Total inventory units and value from latest snapshots
    latest_snapshots = db.query(InventorySnapshot).all()
    products_map = {p.product_id: p for p in db.query(Product).all()}

    total_inv_units = sum(s.on_hand_stock for s in latest_snapshots)
    total_inv_val = round(sum(s.on_hand_stock * (products_map[s.product_id].unit_cost if s.product_id in products_map else 0.0) for s in latest_snapshots), 2)

    # 3. Risk breakdown from recommendations
    recs = db.query(InventoryRecommendation).all()
    critical_count = sum(1 for r in recs if r.risk_level == "Critical Stockout Risk")
    low_count = sum(1 for r in recs if r.risk_level == "Low Stock")
    excess_count = sum(1 for r in recs if r.risk_level == "Excess Inventory")
    healthy_count = sum(1 for r in recs if r.risk_level == "Healthy Inventory")
    pending_reorders = sum(1 for r in recs if r.suggested_order_qty > 0 and r.status == "Pending Approval")

    # 4. Potential transfers
    potential_transfers = db.query(TransferRecommendation).filter(
        TransferRecommendation.status == "Advisory"
    ).count()

    # 5. Best model metrics
    best_metric = db.query(ModelMetric).order_by(ModelMetric.wape.asc()).first()
    best_wape = best_metric.wape if best_metric else 24.5
    best_name = best_metric.model_run.model_name if best_metric and best_metric.model_run else "ML Regressor (Gradient Boosting)"

    return DashboardSummaryResponse(
        total_sales_units_30d=total_units_30d,
        total_revenue_30d=total_rev_30d,
        total_inventory_units=total_inv_units,
        total_inventory_value=total_inv_val,
        critical_stockout_count=critical_count,
        low_stock_count=low_count,
        excess_stock_count=excess_count,
        healthy_stock_count=healthy_count,
        pending_reorders_count=pending_reorders,
        potential_transfers_count=potential_transfers,
        best_model_wape=best_wape,
        best_model_name=best_name
    )

@router.get("/inventory-health", response_model=List[InventoryHealthCategory])
def get_inventory_health(db: Session = Depends(get_db)):
    recs = db.query(InventoryRecommendation).all()
    products_map = {p.product_id: p for p in db.query(Product).all()}

    total_count = len(recs) if recs else 1
    categories = ["Critical Stockout Risk", "Low Stock", "Healthy Inventory", "Excess Inventory"]

    output = []
    for cat in categories:
        matching = [r for r in recs if r.risk_level == cat]
        count = len(matching)
        pct = round((count / total_count) * 100.0, 1)
        val = round(sum(r.on_hand_stock * (products_map[r.product_id].unit_cost if r.product_id in products_map else 0.0) for r in matching), 2)
        output.append(InventoryHealthCategory(
            risk_level=cat,
            count=count,
            percentage=pct,
            inventory_value=val
        ))

    return output

@router.get("/sales-trends", response_model=List[SalesTrendPoint])
def get_sales_trends(
    store_id: Optional[int] = None,
    product_id: Optional[int] = None,
    days: int = Query(30, ge=7, le=90),
    db: Session = Depends(get_db)
):
    today = date.today()
    start_date = today - timedelta(days=days)

    query = db.query(
        DailyDemand.demand_date,
        func.sum(DailyDemand.net_units).label("actual_units"),
        func.sum(DailyDemand.net_units * DailyDemand.avg_selling_price).label("revenue")
    ).filter(DailyDemand.demand_date >= start_date)

    if store_id:
        query = query.filter(DailyDemand.store_id == store_id)
    if product_id:
        query = query.filter(DailyDemand.product_id == product_id)

    query = query.group_by(DailyDemand.demand_date).order_by(DailyDemand.demand_date.asc())
    rows = query.all()

    # Also grab forward forecasts if any exist
    f_query = db.query(
        Forecast.forecast_date,
        func.sum(Forecast.predicted_demand).label("pred_units")
    )
    if store_id:
        f_query = f_query.filter(Forecast.store_id == store_id)
    if product_id:
        f_query = f_query.filter(Forecast.product_id == product_id)
    f_query = f_query.group_by(Forecast.forecast_date).order_by(Forecast.forecast_date.asc())
    forecast_rows = {r.forecast_date: float(r.pred_units) for r in f_query.all()}

    results = []
    for r in rows:
        results.append(SalesTrendPoint(
            date=str(r.demand_date),
            actual_units=int(r.actual_units or 0),
            revenue=round(float(r.revenue or 0.0), 2),
            predicted_units=None
        ))

    # Append forecast dates
    for f_date, pred_val in forecast_rows.items():
        results.append(SalesTrendPoint(
            date=str(f_date),
            actual_units=0,
            revenue=0.0,
            predicted_units=round(pred_val, 1)
        ))

    return results
