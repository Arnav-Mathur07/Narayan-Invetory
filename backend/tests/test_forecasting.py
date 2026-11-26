import pytest
import numpy as np
import pandas as pd
from datetime import date, timedelta

from backend.app.forecasting.baselines import NaiveForecaster, SeasonalNaiveForecaster, MovingAverageForecaster
from backend.app.forecasting.smoothing import ExponentialSmoothingForecaster
from backend.app.forecasting.ml_models import MLDemandRegressor
from backend.app.evaluation.metrics import calculate_forecast_metrics

@pytest.fixture
def sample_demand_data():
    np.random.seed(42)
    dates = [date(2026, 1, 1) + timedelta(days=i) for i in range(90)]
    # Seasonal weekly wave: base + 5 on weekends
    units = [int(10 + 5 * np.sin(2 * np.pi * i / 7) + np.random.normal(0, 1)) for i in range(90)]
    return pd.DataFrame({
        "store_id": 1,
        "product_id": 1,
        "demand_date": dates,
        "net_units": [max(0, u) for u in units],
        "promo_active": False,
        "avg_selling_price": 40.0,
        "stockout_incurred": False
    })

def test_metrics_calculation():
    actuals = np.array([10, 20, 30, 40, 0])
    preds = np.array([12, 18, 35, 38, 2])
    metrics = calculate_forecast_metrics(actuals, preds)
    assert metrics["mae"] == pytest.approx(2.6, abs=0.01)
    assert metrics["wape"] > 0
    assert "bias_pct" in metrics
    assert metrics["sample_count"] == 5

def test_all_models_fit_and_predict(sample_demand_data):
    models = [
        NaiveForecaster(),
        SeasonalNaiveForecaster(season_length=7),
        MovingAverageForecaster(window=14),
        ExponentialSmoothingForecaster(season_length=7),
        MLDemandRegressor(model_type_variant="GradientBoosting")
    ]

    for model in models:
        model.fit(sample_demand_data)
        preds, lower, upper = model.predict(horizon_days=30)

        assert len(preds) == 30
        assert len(lower) == 30
        assert len(upper) == 30
        # Invariant: Non-negative predictions
        assert np.all(preds >= 0)
        assert np.all(lower >= 0)
        assert np.all(upper >= lower)

def test_chronological_evaluation_produces_valid_metrics(sample_demand_data):
    model = SeasonalNaiveForecaster(season_length=7)
    res = model.evaluate_chronological(sample_demand_data, test_days=14)
    assert res["wape"] < 50.0 # Reasonably accurate for seasonal pattern
    assert res["sample_count"] == 14
