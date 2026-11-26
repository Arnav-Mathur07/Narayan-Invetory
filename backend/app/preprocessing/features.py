import logging
import pandas as pd
import numpy as np

logger = logging.getLogger(__name__)

class FeatureEngineer:
    """
    Generates leak-free time-series and calendar features for product-store demand forecasting.
    Crucial guarantee: All lag and rolling features are shifted by at least 1 day
    so that predicting demand at day t uses only observations up to t - 1.
    """

    @staticmethod
    def extract_features(demand_df: pd.DataFrame) -> pd.DataFrame:
        df = demand_df.copy()
        df["demand_date"] = pd.to_datetime(df["demand_date"])
        df = df.sort_values(["store_id", "product_id", "demand_date"]).reset_index(drop=True)

        grouped = df.groupby(["store_id", "product_id"])

        # 1. Calendar & Cyclical features
        df["day_of_week"] = df["demand_date"].dt.day_of_week
        df["day_of_month"] = df["demand_date"].dt.day
        df["month"] = df["demand_date"].dt.month
        df["is_weekend"] = df["day_of_week"].isin([5, 6]).astype(int)

        # 2. Demand Lags (Shifted strictly >= 1)
        for lag in [1, 2, 3, 7, 14, 21, 28]:
            df[f"lag_{lag}"] = grouped["net_units"].shift(lag)

        # 3. Rolling Statistics over shifted values to prevent look-ahead bias
        # Shift net_units by 1 before calculating rolling window statistics
        shifted_units = grouped["net_units"].shift(1)

        # Rolling 7 days
        df["rolling_mean_7"] = grouped["net_units"].transform(
            lambda x: x.shift(1).rolling(window=7, min_periods=1).mean()
        )
        df["rolling_std_7"] = grouped["net_units"].transform(
            lambda x: x.shift(1).rolling(window=7, min_periods=1).std()
        ).fillna(0.0)

        # Rolling 14 days
        df["rolling_mean_14"] = grouped["net_units"].transform(
            lambda x: x.shift(1).rolling(window=14, min_periods=1).mean()
        )
        df["rolling_std_14"] = grouped["net_units"].transform(
            lambda x: x.shift(1).rolling(window=14, min_periods=1).std()
        ).fillna(0.0)

        # Rolling 28 days
        df["rolling_mean_28"] = grouped["net_units"].transform(
            lambda x: x.shift(1).rolling(window=28, min_periods=1).mean()
        )
        df["rolling_std_28"] = grouped["net_units"].transform(
            lambda x: x.shift(1).rolling(window=28, min_periods=1).std()
        ).fillna(0.0)

        # Rolling min and max (7 days)
        df["rolling_min_7"] = grouped["net_units"].transform(
            lambda x: x.shift(1).rolling(window=7, min_periods=1).min()
        )
        df["rolling_max_7"] = grouped["net_units"].transform(
            lambda x: x.shift(1).rolling(window=7, min_periods=1).max()
        )

        # 4. Exogenous promotional feature
        df["promo_flag"] = df["promo_active"].astype(int)

        # Fill any remaining NaNs from early lags with zero or forward-fill
        feature_cols = [c for c in df.columns if c.startswith("lag_") or c.startswith("rolling_")]
        df[feature_cols] = df[feature_cols].fillna(0.0)

        return df
