import datetime
from datetime import timedelta, date
import random
import logging
import numpy as np
import pandas as pd
from sqlalchemy.orm import Session

from backend.app.models.entities import (
    Store, Category, Supplier, Product, Sale, DailyDemand,
    InventorySnapshot, Promotion
)

logger = logging.getLogger(__name__)

def seed_database(db: Session, num_days: int = 180, force: bool = False):
    """
    Populates the database with a high-fidelity multi-store e-commerce dataset:
    - 5 Stores across diverse geographical regions and traffic volumes
    - 4 Product Categories and 4 Qualified Suppliers
    - 25 Distinct SKUs with realistic cost/price, pack sizes, and lead times
    - 180 Days of continuous daily sales history with seasonal and promotional dynamics
    - Current multi-store inventory snapshots demonstrating stockouts, low-stock,
      excess inventory, and multi-store rebalancing transfer opportunities.
    """
    # Check if data already exists
    existing_stores = db.query(Store).count()
    if existing_stores > 0 and not force:
        logger.info("Database already seeded. Skipping.")
        return

    logger.info("Seeding database with fresh retail dataset...")
    random.seed(42)
    np.random.seed(42)

    # 1. Clean slate if forced
    if force:
        for model in [Sale, DailyDemand, InventorySnapshot, Product, Supplier, Category, Store, Promotion]:
            db.query(model).delete()
        db.commit()

    # 2. Insert Stores
    stores_data = [
        {"store_code": "STR-NYC", "name": "Midtown Flagship Store", "city": "New York", "state": "NY", "store_type": "Flagship", "square_footage": 14000.0, "volume_multiplier": 1.45},
        {"store_code": "STR-BOS", "name": "Back Bay Retail Hub", "city": "Boston", "state": "MA", "store_type": "Retail", "square_footage": 7500.0, "volume_multiplier": 1.00},
        {"store_code": "STR-CHI", "name": "Downtown Loop Center", "city": "Chicago", "state": "IL", "store_type": "Retail", "square_footage": 9200.0, "volume_multiplier": 1.20},
        {"store_code": "STR-ATX", "name": "Austin Tech Ridge", "city": "Austin", "state": "TX", "store_type": "Outlet", "square_footage": 6000.0, "volume_multiplier": 0.85},
        {"store_code": "STR-SEA", "name": "Pike Market Pavilion", "city": "Seattle", "state": "WA", "store_type": "Retail", "square_footage": 8000.0, "volume_multiplier": 0.95},
    ]

    store_objs = []
    for s in stores_data:
        mult = s.pop("volume_multiplier")
        store = Store(**s)
        db.add(store)
        store_objs.append((store, mult))
    db.commit()

    # 3. Insert Categories
    categories_data = [
        {"name": "Electronics & Audio", "description": "High-fidelity audio, connectivity hubs, and desktop peripherals"},
        {"name": "Apparel & Activewear", "description": "Premium basics, technical fleece, and lifestyle outerwear"},
        {"name": "Home & Kitchenware", "description": "Specialty coffee apparatus, cutlery, and culinary prep essentials"},
        {"name": "Beauty & Wellness", "description": "Active dermatological serums, natural cleansers, and aromatherapy"}
    ]
    cat_objs = []
    for c in categories_data:
        cat = Category(**c)
        db.add(cat)
        cat_objs.append(cat)
    db.commit()

    # 4. Insert Suppliers
    suppliers_data = [
        {"name": "Apex Global Logistics", "contact_email": "orders@apexlogistics.com", "default_lead_time_days": 5, "reliability_rating": 0.96},
        {"name": "Pacific Rim Sourcing", "contact_email": "inbound@pacificrimsource.com", "default_lead_time_days": 7, "reliability_rating": 0.93},
        {"name": "Vanguard Direct Supply", "contact_email": "orders@vanguarddirect.com", "default_lead_time_days": 10, "reliability_rating": 0.90},
        {"name": "Nordic Prime Distribution", "contact_email": "supply@nordicprime.com", "default_lead_time_days": 14, "reliability_rating": 0.88}
    ]
    sup_objs = []
    for sup in suppliers_data:
        s_obj = Supplier(**sup)
        db.add(s_obj)
        sup_objs.append(s_obj)
    db.commit()

    # 5. Insert 25 Products
    products_data = [
        # Electronics
        ("SKU-ELC-01", "ANC Wireless Headphones Pro", 0, 0, 85.0, 199.99, 6, 12, 5, 8.5),
        ("SKU-ELC-02", "100W GaN Fast Charger Hub", 0, 0, 24.0, 59.99, 12, 24, 5, 14.0),
        ("SKU-ELC-03", "Mechanical RGB Gaming Keyboard", 0, 1, 48.0, 119.99, 6, 12, 7, 7.0),
        ("SKU-ELC-04", "4K Ultra-HD Stream Webcam", 0, 1, 42.0, 99.99, 6, 12, 7, 9.5),
        ("SKU-ELC-05", "Waterproof Bluetooth Speaker", 0, 2, 30.0, 79.99, 10, 20, 10, 11.0),
        ("SKU-ELC-06", "Dual-Screen Articulated Arm", 0, 2, 38.0, 89.99, 4, 8, 10, 5.0),
        # Apparel
        ("SKU-APP-01", "Heavyweight Fleece Pullover", 1, 1, 28.0, 75.00, 10, 30, 7, 12.0),
        ("SKU-APP-02", "Organic Cotton Classic Tee", 1, 1, 9.5, 28.00, 24, 72, 7, 24.0),
        ("SKU-APP-03", "Performance Stretch Denim", 1, 2, 34.0, 88.00, 8, 24, 10, 8.0),
        ("SKU-APP-04", "Merino Wool Athletic Sock 3-Pack", 1, 0, 7.2, 22.00, 20, 60, 5, 18.0),
        ("SKU-APP-05", "All-Weather Commuter Jacket", 1, 3, 65.0, 160.00, 5, 15, 14, 4.5),
        ("SKU-APP-06", "Ribbed Knit Merino Beanie", 1, 1, 11.0, 32.00, 15, 45, 7, 10.0),
        # Home & Kitchenware
        ("SKU-KIT-01", "Precision Pour-Over Kettle", 2, 1, 32.0, 79.00, 6, 12, 7, 7.5),
        ("SKU-KIT-02", "Vacuum Insulated Tumbler 24oz", 2, 0, 11.5, 34.00, 12, 36, 5, 21.0),
        ("SKU-KIT-03", "High-Torque Nutrient Blender", 2, 2, 54.0, 139.00, 4, 8, 10, 5.5),
        ("SKU-KIT-04", "Borosilicate Glass Meal Prep Set", 2, 1, 21.0, 52.00, 8, 24, 7, 13.0),
        ("SKU-KIT-05", "Pre-Seasoned 10-Inch Cast Skillet", 2, 3, 19.0, 48.00, 6, 18, 14, 9.0),
        ("SKU-KIT-06", "Japanese High-Carbon Chef Knife", 2, 3, 44.0, 110.00, 6, 12, 14, 6.0),
        ("SKU-KIT-07", "Organic End-Grain Bamboo Board", 2, 0, 14.0, 36.00, 10, 20, 5, 11.5),
        # Beauty & Wellness
        ("SKU-BTW-01", "Multi-Molecular Hyaluronic Serum", 3, 0, 12.0, 38.00, 12, 36, 5, 17.0),
        ("SKU-BTW-02", "Vitamin C Brightening Cleanser", 3, 0, 9.0, 26.00, 12, 36, 5, 16.0),
        ("SKU-BTW-03", "Mineral Broad Spectrum SPF 50", 3, 1, 14.0, 36.00, 12, 24, 7, 15.0),
        ("SKU-BTW-04", "Cold-Pressed Moroccan Argan Oil", 3, 2, 15.5, 42.00, 10, 20, 10, 8.5),
        ("SKU-BTW-05", "Ceramide Barrier Night Cream", 3, 1, 18.0, 48.00, 8, 24, 7, 10.5),
        ("SKU-BTW-06", "Ultrasonic Ceramic Oil Diffuser", 3, 2, 22.0, 58.00, 6, 18, 10, 6.5)
    ]

    prod_objs = []
    base_demands = []
    for sku, name, cat_idx, sup_idx, cost, price, pack, moq, lt, base_dem in products_data:
        p = Product(
            sku=sku,
            name=name,
            category_id=cat_objs[cat_idx].category_id,
            supplier_id=sup_objs[sup_idx].supplier_id,
            unit_cost=cost,
            unit_price=price,
            pack_size=pack,
            min_order_qty=moq,
            lead_time_days=lt
        )
        db.add(p)
        prod_objs.append(p)
        base_demands.append(base_dem)
    db.commit()

    # 6. Generate 180 Days of Daily Sales & Aggregate DailyDemand
    today = date.today()
    start_date = today - timedelta(days=num_days)

    sales_records = []
    daily_demand_records = []

    logger.info(f"Generating time-series from {start_date} to {today} ({num_days} days)...")

    for day_idx in range(num_days):
        current_date = start_date + timedelta(days=day_idx)
        dow = current_date.weekday()  # 0=Mon, 6=Sun

        # Weekend demand uplift (Friday, Saturday, Sunday)
        dow_multiplier = 1.35 if dow in [4, 5, 6] else 0.90
        # Month-end / Payday uplift (around 1st and 15th)
        day_of_month = current_date.day
        payday_mult = 1.25 if (day_of_month in [1, 2, 14, 15, 30, 31]) else 1.0

        # Promo calendar: every 3 weeks there is a 3-day promotion
        is_promo_period = (day_idx % 21) in [0, 1, 2]

        for s_idx, (store, store_mult) in enumerate(store_objs):
            for p_idx, product in enumerate(prod_objs):
                base_d = base_demands[p_idx]

                # Combined expected demand mean
                expected_demand = base_d * store_mult * dow_multiplier * payday_mult
                if is_promo_period:
                    expected_demand *= 1.40  # 40% promo lift

                # Poisson/Negative Binomial distribution for count data
                actual_demand = np.random.poisson(expected_demand)

                # Occasional return (2% probability)
                is_ret = (random.random() < 0.02) and (actual_demand > 0)
                return_qty = 1 if is_ret else 0

                net_units = max(0, actual_demand - return_qty)
                unit_price = product.unit_price * (0.85 if is_promo_period else 1.0)
                revenue = round(net_units * unit_price, 2)

                # Add Sale record
                sale = Sale(
                    store_id=store.store_id,
                    product_id=product.product_id,
                    sale_date=current_date,
                    units_sold=actual_demand,
                    unit_selling_price=unit_price,
                    revenue=revenue,
                    is_promotion=is_promo_period,
                    discount_percent=0.15 if is_promo_period else 0.0,
                    is_return=is_ret,
                    return_units=return_qty
                )
                sales_records.append(sale)

                # Add DailyDemand aggregate
                demand = DailyDemand(
                    store_id=store.store_id,
                    product_id=product.product_id,
                    demand_date=current_date,
                    net_units=net_units,
                    promo_active=is_promo_period,
                    avg_selling_price=unit_price,
                    stockout_incurred=False
                )
                daily_demand_records.append(demand)

    # Batch commit sales and demand
    db.bulk_save_objects(sales_records)
    db.bulk_save_objects(daily_demand_records)
    db.commit()
    logger.info(f"Seeded {len(sales_records)} sales transactions and daily demand records.")

    # 7. Seed Deliberate Realistic Inventory Snapshots as of Today
    # We construct distinct inventory scenarios across stores to clearly demonstrate:
    # - Critical Stockout Risk (e.g. NYC on high movers)
    # - Low Stock / Reorder Point trigger
    # - Excess Inventory (e.g. Austin on the same high movers, ideal for transfer!)
    # - Healthy Inventory
    snapshot_records = []

    for s_idx, (store, store_mult) in enumerate(store_objs):
        for p_idx, product in enumerate(prod_objs):
            base_d = base_demands[p_idx]
            daily_rate = base_d * store_mult
            lead_demand = daily_rate * product.lead_time_days

            # Deliberate scenario injection:
            # Scenario A: Product 0 & 1 at NYC Flagship -> Imminent stockout (on_hand < 0.4 * lead_demand)
            if store.store_code == "STR-NYC" and p_idx in [0, 1, 6]:
                on_hand = int(round(lead_demand * 0.25))
                on_order = 0
                allocated = 2
                backorders = 0
            # Scenario B: Same products at Austin Outlet (STR-ATX) -> Heavy excess (on_hand > 5 * lead_demand)
            elif store.store_code == "STR-ATX" and p_idx in [0, 1, 6]:
                on_hand = int(round(lead_demand * 5.5)) + 40
                on_order = 0
                allocated = 0
                backorders = 0
            # Scenario C: Low stock / ROP trigger (on_hand around lead_demand)
            elif s_idx % 2 == 0 and p_idx in [2, 7, 12, 19]:
                on_hand = int(round(lead_demand * 1.05))
                on_order = 0
                allocated = 1
                backorders = 0
            # Scenario D: Heavy excess in Seattle
            elif store.store_code == "STR-SEA" and p_idx in [3, 8, 14]:
                on_hand = int(round(lead_demand * 4.2)) + 30
                on_order = 0
                allocated = 0
                backorders = 0
            # Scenario E: Healthy, well-balanced inventory
            else:
                # 2.5x to 3.5x lead demand = healthy cushion
                on_hand = int(round(lead_demand * random.uniform(2.2, 3.2))) + product.pack_size
                on_order = product.pack_size if random.random() < 0.3 else 0
                allocated = random.randint(0, 3)
                backorders = 0

            snap = InventorySnapshot(
                store_id=store.store_id,
                product_id=product.product_id,
                snapshot_date=today,
                on_hand_stock=max(0, on_hand),
                on_order_stock=on_order,
                allocated_stock=allocated,
                backorder_units=backorders,
                is_simulated=True
            )
            snapshot_records.append(snap)

    db.bulk_save_objects(snapshot_records)
    db.commit()
    logger.info(f"Seeded {len(snapshot_records)} current inventory snapshot records.")
