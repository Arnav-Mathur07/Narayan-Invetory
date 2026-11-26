import pytest
from backend.app.core.database import SessionLocal
from backend.app.main import health_check
from backend.app.api.v1.endpoints.dashboard import get_dashboard_summary, get_inventory_health, get_sales_trends
from backend.app.api.v1.endpoints.stores import get_stores, get_store
from backend.app.api.v1.endpoints.products import get_products, get_product
from backend.app.api.v1.endpoints.inventory import get_inventory_status, get_recommendations, update_recommendation_status, StatusUpdateRequest
from backend.app.api.v1.endpoints.transfers import get_transfer_recommendations
from backend.app.api.v1.endpoints.forecasts import get_model_performance, get_forecasts
from backend.app.api.v1.endpoints.data import get_data_status, get_data_quality_report

@pytest.fixture
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()

def test_health_check_endpoint():
    res = health_check()
    assert res["status"] == "healthy"
    assert "service" in res

def test_dashboard_summary_endpoint(db):
    summary = get_dashboard_summary(db)
    assert summary.total_sales_units_30d > 0
    assert summary.total_inventory_units > 0
    assert summary.critical_stockout_count >= 0
    assert summary.best_model_wape > 0

def test_dashboard_inventory_health_endpoint(db):
    health = get_inventory_health(db)
    assert len(health) == 4
    categories = [h.risk_level for h in health]
    assert "Critical Stockout Risk" in categories
    assert "Healthy Inventory" in categories

def test_stores_endpoints(db):
    stores = get_stores(db)
    assert len(stores) == 5
    s1 = get_store(store_id=1, db=db)
    assert s1.store_id == 1
    assert s1.store_code == "STR-NYC"

def test_products_endpoints(db):
    products = get_products(db=db)
    assert len(products) == 25
    p1 = get_product(product_id=1, db=db)
    assert p1.product_id == 1
    assert p1.sku == "SKU-ELC-01"

def test_inventory_and_recommendations_endpoints(db):
    inv_items = get_inventory_status(db=db)
    assert len(inv_items) > 0

    recs = get_recommendations(db=db)
    assert len(recs) > 0
    first_rec = recs[0]

    # Test status update
    res = update_recommendation_status(
        rec_id=first_rec.rec_id,
        body=StatusUpdateRequest(status="Approved"),
        db=db
    )
    assert res["status"] == "Approved"

def test_transfers_endpoint(db):
    transfers = get_transfer_recommendations(db=db)
    assert len(transfers) > 0
    assert transfers[0].suggested_transfer_qty > 0
    assert transfers[0].status == "Advisory"

def test_forecast_performance_endpoint(db):
    perf = get_model_performance(store_id=1, product_id=1, db=db)
    assert len(perf) == 5  # 5 models evaluated
    wapes = [p.wape for p in perf]
    assert min(wapes) <= max(wapes)

def test_data_quality_endpoint(db):
    status = get_data_status(db)
    assert status["is_ready_for_forecasting"] is True

    report = get_data_quality_report(db)
    assert report.is_suitable_for_forecasting is True
    assert report.quality_score >= 80.0
