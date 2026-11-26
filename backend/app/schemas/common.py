from typing import List, Optional, Any, Dict
from datetime import date, datetime
from pydantic import BaseModel, Field, ConfigDict

# --- Store Schemas ---
class StoreBase(BaseModel):
    store_code: str
    name: str
    city: str
    state: str
    store_type: str = "Retail"
    square_footage: float = 5000.0
    is_active: bool = True

class StoreResponse(StoreBase):
    model_config = ConfigDict(from_attributes=True)
    store_id: int
    created_at: Optional[datetime] = None

# --- Category & Supplier Schemas ---
class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    category_id: int
    name: str
    parent_category_id: Optional[int] = None
    description: Optional[str] = None

class SupplierResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    supplier_id: int
    name: str
    contact_email: Optional[str] = None
    default_lead_time_days: int
    reliability_rating: float

# --- Product Schemas ---
class ProductBase(BaseModel):
    sku: str
    name: str
    category_id: int
    supplier_id: Optional[int] = None
    unit_cost: float
    unit_price: float
    pack_size: int = 1
    min_order_qty: int = 1
    lead_time_days: int = 7

class ProductResponse(ProductBase):
    model_config = ConfigDict(from_attributes=True)
    product_id: int
    category_name: Optional[str] = None
    supplier_name: Optional[str] = None
    created_at: Optional[datetime] = None

# --- Sales & Demand Schemas ---
class DailyDemandResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    demand_id: int
    store_id: int
    product_id: int
    demand_date: date
    net_units: int
    promo_active: bool
    avg_selling_price: float
    stockout_incurred: bool

class SalesTrendPoint(BaseModel):
    date: str
    actual_units: int
    revenue: float
    predicted_units: Optional[float] = None

# --- Forecast Schemas ---
class ForecastGenerateRequest(BaseModel):
    store_id: Optional[int] = None
    product_id: Optional[int] = None
    category_id: Optional[int] = None
    horizon_days: int = Field(default=30, ge=7, le=90)
    model_name: Optional[str] = "Auto_Best"

class ForecastItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    forecast_id: Optional[int] = None
    store_id: int
    product_id: int
    product_name: Optional[str] = None
    store_name: Optional[str] = None
    forecast_date: date
    horizon_days: int
    predicted_demand: float
    lower_bound: Optional[float] = None
    upper_bound: Optional[float] = None

class ModelMetricResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    metric_id: Optional[int] = None
    model_name: str
    model_type: str
    horizon_days: int
    mae: float
    rmse: float
    wape: float
    bias_pct: float
    sample_count: int

# --- Inventory & Recommendation Schemas ---
class InventoryStatusItem(BaseModel):
    product_id: int
    sku: str
    product_name: str
    category_name: str
    store_id: int
    store_name: str
    on_hand_stock: int
    on_order_stock: int
    allocated_stock: int
    inventory_position: int
    forecasted_lead_demand: float
    safety_stock: float
    reorder_point: float
    days_of_supply: float
    risk_level: str
    pack_size: int
    min_order_qty: int
    lead_time_days: int

class InventoryRecommendationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    rec_id: int
    store_id: int
    store_name: str
    product_id: int
    product_name: str
    sku: str
    run_date: date
    on_hand_stock: int
    inventory_position: int
    forecasted_lead_demand: float
    safety_stock: float
    reorder_point: float
    suggested_order_qty: int
    risk_level: str
    explanation_text: str
    calculation_details_json: Optional[str] = "{}"
    status: str
    created_at: Optional[datetime] = None

# --- Transfer Schemas ---
class TransferRecommendationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    transfer_id: int
    product_id: int
    sku: str
    product_name: str
    from_store_id: int
    from_store_name: str
    to_store_id: int
    to_store_name: str
    suggested_transfer_qty: int
    priority_score: float
    transfer_rationale: str
    estimated_transit_days: int
    feasibility_status: str
    status: str
    created_at: Optional[datetime] = None

# --- Dashboard Schemas ---
class DashboardSummaryResponse(BaseModel):
    total_sales_units_30d: int
    total_revenue_30d: float
    total_inventory_units: int
    total_inventory_value: float
    critical_stockout_count: int
    low_stock_count: int
    excess_stock_count: int
    healthy_stock_count: int
    pending_reorders_count: int
    potential_transfers_count: int
    best_model_wape: float
    best_model_name: str

class InventoryHealthCategory(BaseModel):
    risk_level: str
    count: int
    percentage: float
    inventory_value: float

class DataQualityReportResponse(BaseModel):
    total_records: int
    date_range_start: Optional[str] = None
    date_range_end: Optional[str] = None
    total_stores: int
    total_products: int
    missing_sales_count: int
    duplicate_records_count: int
    anomalous_outliers_count: int
    is_suitable_for_forecasting: bool
    quality_score: float
    issues_summary: List[str]
