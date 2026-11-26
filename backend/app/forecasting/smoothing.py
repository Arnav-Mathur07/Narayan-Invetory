from typing import Tuple
import numpy as np
import pandas as pd
from backend.app.forecasting.base import BaseForecaster

class ExponentialSmoothingForecaster(BaseForecaster):
    """
    Model 4: Holt-Winters Exponential Smoothing with Level, Trend, and Weekly Seasonality (m=7).
    """
    def __init__(self, alpha: float = 0.2, beta: float = 0.05, gamma: float = 0.2, season_length: int = 7):
        super().__init__(name="Holt_Winters_Exponential_Smoothing", model_type="Holt_Winters")
        self.alpha = alpha
        self.beta = beta
        self.gamma = gamma
        self.m = season_length
        self.level: float = 0.0
        self.trend: float = 0.0
        self.seasonals: np.ndarray = np.zeros(self.m)

    def fit(self, df: pd.DataFrame) -> "ExponentialSmoothingForecaster":
        values = df["net_units"].values.astype(float)
        n = len(values)

        if n < self.m * 2:
            # Fallback if series is shorter than 2 seasons
            self.level = float(np.mean(values)) if n > 0 else 0.0
            self.trend = 0.0
            self.seasonals = np.zeros(self.m)
            self.residual_std = float(np.std(values)) if n > 1 else 1.0
            self.is_fitted = True
            return self

        # Initialize level and trend from first two seasons
        season_1_mean = np.mean(values[:self.m])
        season_2_mean = np.mean(values[self.m:2*self.m])
        self.trend = (season_2_mean - season_1_mean) / self.m
        self.level = season_1_mean

        # Initialize seasonal indices
        self.seasonals = np.zeros(self.m)
        for i in range(self.m):
            self.seasonals[i] = values[i] - self.level

        # Run filtering forward across series
        level = self.level
        trend = self.trend
        seasonals = self.seasonals.copy()
        fitted = np.zeros(n)

        for t in range(n):
            s_idx = t % self.m
            val = values[t]
            prev_level = level
            prev_trend = trend
            prev_seasonal = seasonals[s_idx]

            # In-sample prediction
            fitted[t] = max(0.0, prev_level + prev_trend + prev_seasonal)

            # Update equations
            level = self.alpha * (val - prev_seasonal) + (1.0 - self.alpha) * (prev_level + prev_trend)
            trend = self.beta * (level - prev_level) + (1.0 - self.beta) * prev_trend
            seasonals[s_idx] = self.gamma * (val - level) + (1.0 - self.gamma) * prev_seasonal

        self.level = level
        # Dampen trend to prevent exploding multi-step forecasts
        self.trend = trend * 0.5
        self.seasonals = seasonals

        residuals = values - fitted
        self.residual_std = float(np.std(residuals)) if len(residuals) > 0 else 1.0
        self.is_fitted = True
        return self

    def predict(self, horizon_days: int) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        preds = np.zeros(horizon_days)
        for h in range(1, horizon_days + 1):
            s_idx = (h - 1) % self.m
            # Linear trend with dampening factor 0.95
            val = self.level + (h * self.trend * (0.95 ** h)) + self.seasonals[s_idx]
            preds[h - 1] = max(0.0, val)

        h_factors = np.sqrt(np.arange(1, horizon_days + 1))
        lower = np.maximum(0.0, preds - (1.96 * self.residual_std * h_factors))
        upper = preds + (1.96 * self.residual_std * h_factors)
        return preds, lower, upper
