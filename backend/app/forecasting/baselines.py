from typing import Tuple
import numpy as np
import pandas as pd
from backend.app.forecasting.base import BaseForecaster

class NaiveForecaster(BaseForecaster):
    """
    Model 1: Naive Baseline Forecaster
    Predicts constant future demand equal to the most recent observation: y_{t+h} = y_t
    """
    def __init__(self):
        super().__init__(name="Naive_LastValue", model_type="Naive")
        self.last_value: float = 0.0

    def fit(self, df: pd.DataFrame) -> "NaiveForecaster":
        values = df["net_units"].values
        self.last_value = float(values[-1]) if len(values) > 0 else 0.0
        # Calculate residuals on in-sample 1-step lag
        if len(values) > 1:
            in_sample_preds = values[:-1]
            residuals = values[1:] - in_sample_preds
            self.residual_std = float(np.std(residuals)) if len(residuals) > 0 else 1.0
        else:
            self.residual_std = 1.0
        self.is_fitted = True
        return self

    def predict(self, horizon_days: int) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        mean_preds = np.full(horizon_days, self.last_value, dtype=float)
        # 95% confidence interval: z = 1.96 * sqrt(h)
        h_factors = np.sqrt(np.arange(1, horizon_days + 1))
        lower = np.maximum(0.0, mean_preds - (1.96 * self.residual_std * h_factors))
        upper = mean_preds + (1.96 * self.residual_std * h_factors)
        return mean_preds, lower, upper


class SeasonalNaiveForecaster(BaseForecaster):
    """
    Model 2: Seasonal Naive Forecaster
    Predicts demand using the equivalent day from the preceding seasonal cycle (7-day week):
    y_{t+h} = y_{t+h-7*k}
    """
    def __init__(self, season_length: int = 7):
        super().__init__(name="Seasonal_Naive_7D", model_type="Seasonal_Naive")
        self.season_length = season_length
        self.seasonal_pattern: np.ndarray = np.zeros(season_length)

    def fit(self, df: pd.DataFrame) -> "SeasonalNaiveForecaster":
        values = df["net_units"].values
        n = len(values)
        if n >= self.season_length:
            self.seasonal_pattern = values[-self.season_length:].astype(float)
            # In-sample seasonal residuals
            residuals = values[self.season_length:] - values[:-self.season_length]
            self.residual_std = float(np.std(residuals)) if len(residuals) > 0 else 1.0
        else:
            self.seasonal_pattern = np.full(self.season_length, np.mean(values) if n > 0 else 0.0)
            self.residual_std = 1.0
        self.is_fitted = True
        return self

    def predict(self, horizon_days: int) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        repeats = int(np.ceil(horizon_days / self.season_length))
        tiled = np.tile(self.seasonal_pattern, repeats)[:horizon_days]
        mean_preds = np.maximum(0.0, tiled.astype(float))

        # Prediction interval grows with seasonal cycles
        cycle_factors = np.sqrt(np.ceil(np.arange(1, horizon_days + 1) / self.season_length))
        lower = np.maximum(0.0, mean_preds - (1.96 * self.residual_std * cycle_factors))
        upper = mean_preds + (1.96 * self.residual_std * cycle_factors)
        return mean_preds, lower, upper


class MovingAverageForecaster(BaseForecaster):
    """
    Model 3: Moving Average Forecaster
    Predicts future demand using the average of the last `window` days:
    y_{t+h} = mean(y_{t-window+1:t})
    """
    def __init__(self, window: int = 14):
        super().__init__(name=f"Moving_Average_{window}D", model_type="Moving_Average")
        self.window = window
        self.mean_value: float = 0.0

    def fit(self, df: pd.DataFrame) -> "MovingAverageForecaster":
        values = df["net_units"].values
        n = len(values)
        window = min(self.window, n) if n > 0 else 1
        self.mean_value = float(np.mean(values[-window:])) if n > 0 else 0.0

        if n > window:
            rolling_means = pd.Series(values).rolling(window=window).mean().dropna().values
            residuals = values[window - 1:] - rolling_means
            self.residual_std = float(np.std(residuals)) if len(residuals) > 0 else 1.0
        else:
            self.residual_std = 1.0

        self.is_fitted = True
        return self

    def predict(self, horizon_days: int) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        mean_preds = np.full(horizon_days, self.mean_value, dtype=float)
        h_factors = np.sqrt(np.arange(1, horizon_days + 1))
        lower = np.maximum(0.0, mean_preds - (1.96 * self.residual_std * h_factors))
        upper = mean_preds + (1.96 * self.residual_std * h_factors)
        return mean_preds, lower, upper
