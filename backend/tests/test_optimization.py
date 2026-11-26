import pytest
from backend.app.optimization.inventory import InventoryOptimizer

def test_safety_stock_formula():
    # 95% service level -> z ~ 1.645
    # daily std = 5.0, lead time = 9 days -> sqrt(9) = 3
    # SS = 1.645 * 5 * 3 = 24.675 -> ~24.68
    ss = InventoryOptimizer.calculate_safety_stock(
        service_level=0.95,
        daily_demand_std=5.0,
        lead_time_days=9
    )
    assert ss == pytest.approx(24.67, abs=0.5)

def test_safety_stock_with_lead_time_variability():
    ss_var = InventoryOptimizer.calculate_safety_stock(
        service_level=0.95,
        daily_demand_std=5.0,
        lead_time_days=9,
        daily_demand_mean=10.0,
        lead_time_std=2.0
    )
    # Lead-time variability increases safety stock requirement
    ss_const = InventoryOptimizer.calculate_safety_stock(
        service_level=0.95,
        daily_demand_std=5.0,
        lead_time_days=9
    )
    assert ss_var > ss_const
