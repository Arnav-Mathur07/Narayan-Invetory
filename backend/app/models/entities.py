import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, Date, DateTime,
    ForeignKey, Text, Index
)
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class Store(Base):
    __tablename__ = "stores"

    store_id = Column(Integer, primary_key=True, index=True)
    store_code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(50), nullable=False)
    store_type = Column(String(50), default="Retail")  # Flagship, Outlet, Retail, Warehouse
    square_footage = Column(Float, default=5000.0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    sales = relationship("Sale", back_populates="store", cascade="all, delete-orphan")
    demand_records = relationship("DailyDemand", back_populates="store", cascade="all, delete-orphan")
    snapshots = relationship("InventorySnapshot", back_populates="store", cascade="all, delete-orphan")
    forecasts = relationship("Forecast", back_populates="store", cascade="all, delete-orphan")
    recommendations = relationship("InventoryRecommendation", back_populates="store", cascade="all, delete-orphan")


class Category(Base):
    __tablename__ = "categories"

    category_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    parent_category_id = Column(Integer, ForeignKey("categories.category_id"), nullable=True)
    description = Column(String(255), nullable=True)

    products = relationship("Product", back_populates="category")


class Supplier(Base):
    __tablename__ = "suppliers"

    supplier_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    contact_email = Column(String(255), nullable=True)
    default_lead_time_days = Column(Integer, default=7)
    reliability_rating = Column(Float, default=0.95)

    products = relationship("Product", back_populates="supplier")


class Product(Base):
    __tablename__ = "products"

    product_id = Column(Integer, primary_key=True, index=True)
    sku = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.category_id"), nullable=False)
    supplier_id = Column(Integer, ForeignKey("suppliers.supplier_id"), nullable=True)
    unit_cost = Column(Float, nullable=False)
    unit_price = Column(Float, nullable=False)
    pack_size = Column(Integer, default=1)
    min_order_qty = Column(Integer, default=1)
    lead_time_days = Column(Integer, default=7)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    category = relationship("Category", back_populates="products")
    supplier = relationship("Supplier", back_populates="products")
    sales = relationship("Sale", back_populates="product", cascade="all, delete-orphan")
    demand_records = relationship("DailyDemand", back_populates="product", cascade="all, delete-orphan")
    snapshots = relationship("InventorySnapshot", back_populates="product", cascade="all, delete-orphan")
    forecasts = relationship("Forecast", back_populates="product", cascade="all, delete-orphan")
    recommendations = relationship("InventoryRecommendation", back_populates="product", cascade="all, delete-orphan")
    transfers = relationship("TransferRecommendation", back_populates="product", cascade="all, delete-orphan")


class Sale(Base):
    __tablename__ = "sales"

    sale_id = Column(Integer, primary_key=True, index=True)
    store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False, index=True)
    sale_date = Column(Date, nullable=False, index=True)
    units_sold = Column(Integer, nullable=False, default=0)
    unit_selling_price = Column(Float, nullable=False)
    revenue = Column(Float, nullable=False)
    is_promotion = Column(Boolean, default=False)
    discount_percent = Column(Float, default=0.0)
    is_return = Column(Boolean, default=False)
    return_units = Column(Integer, default=0)

    store = relationship("Store", back_populates="sales")
    product = relationship("Product", back_populates="sales")

    __table_args__ = (
        Index("idx_sales_store_product_date", "store_id", "product_id", "sale_date"),
    )


class DailyDemand(Base):
    __tablename__ = "daily_demand"

    demand_id = Column(Integer, primary_key=True, index=True)
    store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False, index=True)
    demand_date = Column(Date, nullable=False, index=True)
    net_units = Column(Integer, nullable=False, default=0)
    promo_active = Column(Boolean, default=False)
    avg_selling_price = Column(Float, nullable=False)
    stockout_incurred = Column(Boolean, default=False)

    store = relationship("Store", back_populates="demand_records")
    product = relationship("Product", back_populates="demand_records")

    __table_args__ = (
        Index("idx_demand_store_product_date", "store_id", "product_id", "demand_date", unique=True),
    )


class InventorySnapshot(Base):
    __tablename__ = "inventory_snapshots"

    snapshot_id = Column(Integer, primary_key=True, index=True)
    store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False, index=True)
    snapshot_date = Column(Date, nullable=False, index=True)
    on_hand_stock = Column(Integer, nullable=False, default=0)
    on_order_stock = Column(Integer, nullable=False, default=0)
    allocated_stock = Column(Integer, nullable=False, default=0)
    backorder_units = Column(Integer, nullable=False, default=0)
    is_simulated = Column(Boolean, default=False)

    store = relationship("Store", back_populates="snapshots")
    product = relationship("Product", back_populates="snapshots")

    __table_args__ = (
        Index("idx_snapshot_store_product_date", "store_id", "product_id", "snapshot_date"),
    )


class Price(Base):
    __tablename__ = "prices"

    price_id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False)
    store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=True)
    effective_date = Column(Date, nullable=False)
    list_price = Column(Float, nullable=False)
    promo_price = Column(Float, nullable=True)


class Promotion(Base):
    __tablename__ = "promotions"

    promo_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    promo_type = Column(String(50), default="Discount")
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    discount_rate = Column(Float, default=0.15)


class ModelRun(Base):
    __tablename__ = "model_runs"

    run_id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(100), nullable=False)
    model_type = Column(String(50), nullable=False)  # Naive, Seasonal_Naive, Moving_Average, Holt_Winters, ML_Regressor
    train_start_date = Column(Date, nullable=False)
    train_end_date = Column(Date, nullable=False)
    test_start_date = Column(Date, nullable=False)
    test_end_date = Column(Date, nullable=False)
    hyperparameters_json = Column(Text, default="{}")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    metrics = relationship("ModelMetric", back_populates="model_run", cascade="all, delete-orphan")
    forecasts = relationship("Forecast", back_populates="model_run", cascade="all, delete-orphan")


class ModelMetric(Base):
    __tablename__ = "model_metrics"

    metric_id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("model_runs.run_id"), nullable=False, index=True)
    store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=True)
    category_id = Column(Integer, ForeignKey("categories.category_id"), nullable=True)
    horizon_days = Column(Integer, nullable=False)
    mae = Column(Float, nullable=False)
    rmse = Column(Float, nullable=False)
    wape = Column(Float, nullable=False)
    bias_pct = Column(Float, nullable=False)
    sample_count = Column(Integer, default=0)

    model_run = relationship("ModelRun", back_populates="metrics")


class Forecast(Base):
    __tablename__ = "forecasts"

    forecast_id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("model_runs.run_id"), nullable=False, index=True)
    store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False, index=True)
    forecast_date = Column(Date, nullable=False, index=True)
    horizon_days = Column(Integer, nullable=False)
    predicted_demand = Column(Float, nullable=False)
    lower_bound = Column(Float, nullable=True)
    upper_bound = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    store = relationship("Store", back_populates="forecasts")
    product = relationship("Product", back_populates="forecasts")
    model_run = relationship("ModelRun", back_populates="forecasts")

    __table_args__ = (
        Index("idx_forecast_store_product_date", "store_id", "product_id", "forecast_date"),
    )


class InventoryRecommendation(Base):
    __tablename__ = "inventory_recommendations"

    rec_id = Column(Integer, primary_key=True, index=True)
    store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False, index=True)
    run_date = Column(Date, nullable=False, index=True)
    on_hand_stock = Column(Integer, nullable=False)
    inventory_position = Column(Integer, nullable=False)
    forecasted_lead_demand = Column(Float, nullable=False)
    safety_stock = Column(Float, nullable=False)
    reorder_point = Column(Float, nullable=False)
    suggested_order_qty = Column(Integer, nullable=False)
    risk_level = Column(String(50), nullable=False)  # Critical Stockout Risk, Low Stock, Healthy Inventory, Excess Inventory
    explanation_text = Column(Text, nullable=False)
    calculation_details_json = Column(Text, default="{}")
    status = Column(String(50), default="Pending Approval")  # Pending Approval, Approved, Rejected, Fulfilled
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    store = relationship("Store", back_populates="recommendations")
    product = relationship("Product", back_populates="recommendations")


class TransferRecommendation(Base):
    __tablename__ = "transfer_recommendations"

    transfer_id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id"), nullable=False, index=True)
    from_store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=False, index=True)
    to_store_id = Column(Integer, ForeignKey("stores.store_id"), nullable=False, index=True)
    suggested_transfer_qty = Column(Integer, nullable=False)
    priority_score = Column(Float, default=1.0)
    transfer_rationale = Column(Text, nullable=False)
    estimated_transit_days = Column(Integer, default=2)
    feasibility_status = Column(String(50), default="Feasible")  # Feasible, Tight Surplus, Cost Inefficient
    status = Column(String(50), default="Advisory")  # Advisory, Approved, Dispatched, Cancelled
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    product = relationship("Product", back_populates="transfers")
    from_store = relationship("Store", foreign_keys=[from_store_id])
    to_store = relationship("Store", foreign_keys=[to_store_id])
