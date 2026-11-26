from typing import Dict, Any, List
import numpy as np

def calculate_forecast_metrics(actual: np.ndarray, predicted: np.ndarray) -> Dict[str, float]:
    """
    Computes rigorous time-series evaluation metrics:
    - MAE: Mean Absolute Error
    - RMSE: Root Mean Squared Error
    - WAPE: Weighted Absolute Percentage Error (immune to zero-division)
    - Bias (%): Forecast Bias (positive = overforecast, negative = underforecast)
    """
    actual = np.asarray(actual, dtype=float)
    predicted = np.asarray(predicted, dtype=float)

    # Invariants: Non-negative demand predictions
    predicted = np.maximum(0.0, predicted)

    errors = predicted - actual
    abs_errors = np.abs(errors)

    mae = float(np.mean(abs_errors))
    rmse = float(np.sqrt(np.mean(errors ** 2)))

    sum_actual = float(np.sum(actual))
    if sum_actual > 0:
        wape = float((np.sum(abs_errors) / sum_actual) * 100.0)
        bias = float((np.sum(errors) / sum_actual) * 100.0)
    else:
        wape = 0.0 if np.sum(abs_errors) == 0 else 100.0
        bias = 0.0

    return {
        "mae": round(mae, 3),
        "rmse": round(rmse, 3),
        "wape": round(wape, 2),
        "bias_pct": round(bias, 2),
        "sample_count": len(actual)
    }
