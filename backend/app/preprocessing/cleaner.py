import logging
from typing import Dict, Any, List, Tuple
import pandas as pd
import numpy as np

logger = logging.getLogger(__name__)

class DataCleaner:
    """
    Cleans raw sales transactions and inventory datasets:
    - Normalizes dates and string columns
    - Handles missing values safely
    - Identifies duplicates
    - Flags anomalous outlier sales via Rolling IQR
    - Segregates genuine zero demand from returns
    """

    @staticmethod
    def clean_sales_dataframe(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        report = {
            "initial_rows": len(df),
            "missing_values_handled": 0,
            "duplicates_removed": 0,
            "anomalies_flagged": 0,
            "negative_sales_adjusted": 0,
            "issues": []
        }

        df = df.copy()

        # Normalize column names
        df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

        # Verify required columns
        required = {"store_id", "product_id", "sale_date", "units_sold"}
        missing_cols = required - set(df.columns)
        if missing_cols:
            raise ValueError(f"Missing required columns in sales data: {missing_cols}")

        # Date parsing
        df["sale_date"] = pd.to_datetime(df["sale_date"], errors="coerce").dt.date
        invalid_dates = df["sale_date"].isna().sum()
        if invalid_dates > 0:
            report["issues"].append(f"Dropped {invalid_dates} rows with invalid dates")
            df = df.dropna(subset=["sale_date"])

        # Check for duplicates
        dup_count = df.duplicated(subset=["store_id", "product_id", "sale_date"]).sum()
        if dup_count > 0:
            report["duplicates_removed"] = int(dup_count)
            agg_dict = {"units_sold": "sum"}
            if "unit_selling_price" in df.columns:
                agg_dict["unit_selling_price"] = "mean"
            if "revenue" in df.columns:
                agg_dict["revenue"] = "sum"
            if "is_promotion" in df.columns:
                agg_dict["is_promotion"] = "max"
            df = df.groupby(["store_id", "product_id", "sale_date"], as_index=False).agg(agg_dict)

        # Missing unit selling price handling
        if "unit_selling_price" in df.columns:
            missing_price = df["unit_selling_price"].isna().sum()
            if missing_price > 0:
                report["missing_values_handled"] += int(missing_price)
                df["unit_selling_price"] = df["unit_selling_price"].fillna(10.0)

        # Negative sales (returns) handling
        negatives = (df["units_sold"] < 0).sum()
        if negatives > 0:
            report["negative_sales_adjusted"] = int(negatives)
            # Store return flag and clip sales to 0 for net demand
            df["is_return"] = df["units_sold"] < 0
            df["return_units"] = np.where(df["units_sold"] < 0, np.abs(df["units_sold"]), 0)
            df["units_sold"] = np.maximum(0, df["units_sold"])
        else:
            df["is_return"] = False
            df["return_units"] = 0

        # Compute revenue if absent
        if "revenue" not in df.columns or df["revenue"].isna().sum() > 0:
            price_col = df["unit_selling_price"] if "unit_selling_price" in df.columns else 10.0
            df["revenue"] = df["units_sold"] * price_col

        # Outlier / Anomaly Detection using IQR per product
        df["is_anomaly"] = False
        for pid, group in df.groupby("product_id"):
            q25 = group["units_sold"].quantile(0.25)
            q75 = group["units_sold"].quantile(0.75)
            iqr = q75 - q25
            upper_bound = q75 + (3.0 * iqr)  # Conservative 3x IQR
            anomalies = (df["product_id"] == pid) & (df["units_sold"] > upper_bound) & (df["units_sold"] > 10)
            df.loc[anomalies, "is_anomaly"] = True

        report["anomalies_flagged"] = int(df["is_anomaly"].sum())
        report["final_rows"] = len(df)
        return df, report
