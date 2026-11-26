from abc import ABC, abstractmethod
from typing import Tuple, Dict, Any, Optional
import numpy as np
import pandas as pd
from backend.app.evaluation.metrics import calculate_forecast_metrics

class BaseForecaster(ABC):
    """
    Abstract interface for all product-store demand forecasting models.
    """
    def __init__(self, name: str, model_type: str):
        self.name = name
        self.model_type = model_type
        self.residual_std: float = 1.0
        self.is_fitted: bool = False

    @abstractmethod
    def fit(self, df: pd.DataFrame) -> "BaseForecaster":
        """
        Fit model on chronological daily demand DataFrame.
        DataFrame must contain columns ['demand_date', 'net_units'].
        """
        pass

    @abstractmethod
    def predict(self, horizon_days: int) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        """
        Generates forecasts for the next `horizon_days`.
        Returns: (predicted_mean, lower_bound, upper_bound)
        """
        pass

    def evaluate_chronological(self, df: pd.DataFrame, test_days: int = 14) -> Dict[str, Any]:
        """
        Evaluates model using a strict chronological holdout split.
        Last `test_days` are used as unseen test set.
        """
        if len(df) <= test_days + 7:
            # Not enough data for meaningful backtest
            return {"mae": 0.0, "rmse": 0.0, "wape": 0.0, "bias_pct": 0.0, "sample_count": 0}

        train_df = df.iloc[:-test_days].copy()
        test_df = df.iloc[-test_days:].copy()

        self.fit(train_df)
        preds, _, _ = self.predict(horizon_days=test_days)

        actuals = test_df["net_units"].values
        metrics = calculate_forecast_metrics(actuals, preds)
        metrics["model_name"] = self.name
        metrics["model_type"] = self.model_type
        metrics["horizon_days"] = test_days
        return metrics
