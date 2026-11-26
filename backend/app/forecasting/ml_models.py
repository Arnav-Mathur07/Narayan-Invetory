from typing import Tuple, List, Dict, Any
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from backend.app.forecasting.base import BaseForecaster
from backend.app.preprocessing.features import FeatureEngineer

class MLDemandRegressor(BaseForecaster):
    """
    Model 5: Supervised ML Demand Forecaster
    Trains a Gradient Boosting Regressor / Random Forest Regressor on leak-free lag,
    rolling statistics, and calendar features with recursive multi-step forecasting.
    """
    def __init__(self, model_type_variant: str = "GradientBoosting"):
        name = f"ML_Regressor_{model_type_variant}"
        super().__init__(name=name, model_type="ML_Regressor")
        self.variant = model_type_variant
        if model_type_variant == "RandomForest":
            self.model = RandomForestRegressor(n_estimators=100, max_depth=6, random_state=42)
        else:
            self.model = GradientBoostingRegressor(n_estimators=100, max_depth=4, learning_rate=0.08, random_state=42)

        self.feature_cols: List[str] = []
        self.last_history_df: pd.DataFrame = pd.DataFrame()

    def fit(self, df: pd.DataFrame) -> "MLDemandRegressor":
        df = df.copy()
        if "store_id" not in df.columns:
            df["store_id"] = 1
        if "product_id" not in df.columns:
            df["product_id"] = 1

        # Extract leak-free lag and calendar features
        feat_df = FeatureEngineer.extract_features(df)
        self.last_history_df = feat_df.copy()

        self.feature_cols = [
            "day_of_week", "day_of_month", "month", "is_weekend",
            "lag_1", "lag_2", "lag_3", "lag_7", "lag_14", "lag_21", "lag_28",
            "rolling_mean_7", "rolling_std_7", "rolling_mean_14", "rolling_mean_28",
            "rolling_min_7", "rolling_max_7", "promo_flag"
        ]

        # Drop warm-up period (first 28 days where long lags are zeroed)
        train_data = feat_df.iloc[28:].copy() if len(feat_df) > 35 else feat_df.copy()

        X = train_data[self.feature_cols].values
        y = train_data["net_units"].values

        self.model.fit(X, y)
        in_sample_preds = self.model.predict(X)
        residuals = y - in_sample_preds
        self.residual_std = float(np.std(residuals)) if len(residuals) > 0 else 1.0
        self.is_fitted = True
        return self

    def predict(self, horizon_days: int) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        if not self.is_fitted or self.last_history_df.empty:
            zeros = np.zeros(horizon_days)
            return zeros, zeros, zeros

        # Multi-step recursive forecasting buffer
        sim_df = self.last_history_df.copy()
        preds = []

        last_date = pd.to_datetime(sim_df["demand_date"].iloc[-1])
        store_id = sim_df["store_id"].iloc[-1]
        product_id = sim_df["product_id"].iloc[-1]

        for step in range(1, horizon_days + 1):
            next_date = last_date + pd.Timedelta(days=step)

            # Construct row for next_date using past values
            past_units = sim_df["net_units"].values
            n_past = len(past_units)

            # Extract calendar features
            dow = next_date.day_of_week
            dom = next_date.day
            month = next_date.month
            is_weekend = 1 if dow in [5, 6] else 0

            # Extract lags from the growing simulated history
            def get_lag(l):
                return float(past_units[-l]) if n_past >= l else float(past_units[0])

            lag_1 = get_lag(1)
            lag_2 = get_lag(2)
            lag_3 = get_lag(3)
            lag_7 = get_lag(7)
            lag_14 = get_lag(14)
            lag_21 = get_lag(21)
            lag_28 = get_lag(28)

            # Rolling stats over past units
            w7 = past_units[-min(7, n_past):]
            w14 = past_units[-min(14, n_past):]
            w28 = past_units[-min(28, n_past):]

            rolling_mean_7 = float(np.mean(w7))
            rolling_std_7 = float(np.std(w7)) if len(w7) > 1 else 0.0
            rolling_mean_14 = float(np.mean(w14))
            rolling_mean_28 = float(np.mean(w28))
            rolling_min_7 = float(np.min(w7))
            rolling_max_7 = float(np.max(w7))
            promo_flag = 0  # Conservative assumed no promo in forward horizon unless specified

            feat_vector = np.array([[
                dow, dom, month, is_weekend,
                lag_1, lag_2, lag_3, lag_7, lag_14, lag_21, lag_28,
                rolling_mean_7, rolling_std_7, rolling_mean_14, rolling_mean_28,
                rolling_min_7, rolling_max_7, promo_flag
            ]])

            pred_val = max(0.0, float(self.model.predict(feat_vector)[0]))
            preds.append(pred_val)

            # Append synthetic row to buffer for next step
            new_row = pd.DataFrame([{
                "store_id": store_id,
                "product_id": product_id,
                "demand_date": next_date,
                "net_units": pred_val,
                "promo_active": False,
                "avg_selling_price": sim_df["avg_selling_price"].iloc[-1],
                "stockout_incurred": False
            }])
            sim_df = pd.concat([sim_df, new_row], ignore_index=True)

        mean_preds = np.array(preds)
        h_factors = np.sqrt(np.arange(1, horizon_days + 1))
        lower = np.maximum(0.0, mean_preds - (1.96 * self.residual_std * h_factors))
        upper = mean_preds + (1.96 * self.residual_std * h_factors)
        return mean_preds, lower, upper
