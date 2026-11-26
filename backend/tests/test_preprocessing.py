import pytest
import pandas as pd
import numpy as np
from datetime import date, timedelta

from backend.app.preprocessing.cleaner import DataCleaner
from backend.app.preprocessing.aggregator import DemandAggregator
from backend.app.preprocessing.features import FeatureEngineer

def test_cleaner_handles_returns_and_duplicates():
    raw_data = pd.DataFrame([
        {"store_id": 1, "product_id": 1, "sale_date": "2026-01-01", "units_sold": 10, "unit_selling_price": 50.0},
        {"store_id": 1, "product_id": 1, "sale_date": "2026-01-01", "units_sold": 5, "unit_selling_price": 50.0}, # duplicate date -> aggregate
        {"store_id": 1, "product_id": 1, "sale_date": "2026-01-02", "units_sold": -3, "unit_selling_price": 50.0}, # return -> handle
        {"store_id": 1, "product_id": 1, "sale_date": "2026-01-03", "units_sold": 8, "unit_selling_price": np.nan}, # missing price -> fill
    ])

    clean_df, report = DataCleaner.clean_sales_dataframe(raw_data)
    assert len(clean_df) == 3
    assert report["duplicates_removed"] == 1
    assert report["negative_sales_adjusted"] == 1
    # Check that return units were captured
    ret_row = clean_df[clean_df["sale_date"] == date(2026, 1, 2)].iloc[0]
    assert ret_row["return_units"] == 3
    assert ret_row["units_sold"] == 0

def test_demand_aggregator_fills_zero_sales_days():
    # Only 2 dates present, day in between is missing
    sales = pd.DataFrame([
        {"store_id": 1, "product_id": 1, "sale_date": date(2026, 1, 1), "units_sold": 5, "return_units": 0, "revenue": 100.0, "unit_selling_price": 20.0, "is_promotion": False},
        {"store_id": 1, "product_id": 1, "sale_date": date(2026, 1, 3), "units_sold": 10, "return_units": 0, "revenue": 200.0, "unit_selling_price": 20.0, "is_promotion": True},
    ])

    daily_df = DemandAggregator.aggregate_to_daily_demand(sales)
    assert len(daily_df) == 3 # Jan 1, Jan 2 (0 units), Jan 3
    jan2_row = daily_df[daily_df["demand_date"] == date(2026, 1, 2)].iloc[0]
    assert jan2_row["net_units"] == 0
    assert jan2_row["promo_active"] == False

def test_feature_engineering_has_no_future_leakage():
    dates = [date(2026, 1, 1) + timedelta(days=i) for i in range(40)]
    demand = pd.DataFrame({
        "store_id": 1,
        "product_id": 1,
        "demand_date": dates,
        "net_units": [i * 2 for i in range(40)],
        "promo_active": False,
        "avg_selling_price": 25.0,
        "stockout_incurred": False
    })

    feat_df = FeatureEngineer.extract_features(demand)
    # Check that lag_1 at index 10 equals net_units at index 9
    assert feat_df.loc[10, "lag_1"] == feat_df.loc[9, "net_units"]
    assert feat_df.loc[10, "lag_7"] == feat_df.loc[3, "net_units"]
    # Check that rolling mean does not include the current day's net_units
    assert feat_df.loc[7, "rolling_mean_7"] == pytest.approx(float(np.mean([i * 2 for i in range(7)])))
