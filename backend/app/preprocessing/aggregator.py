import logging
from typing import List, Dict, Any
import pandas as pd
import numpy as np
from datetime import date

logger = logging.getLogger(__name__)

class DemandAggregator:
    """
    Aggregates cleaned transaction sales into full, non-sparse daily demand time-series.
    Critical rule: Days with zero sales must be explicitly present as 0 demand,
    not omitted as missing rows.
    """

    @staticmethod
    def aggregate_to_daily_demand(sales_df: pd.DataFrame) -> pd.DataFrame:
        df = sales_df.copy()
        df["sale_date"] = pd.to_datetime(df["sale_date"])

        # Base aggregation per store-product-date
        daily = df.groupby(["store_id", "product_id", "sale_date"], as_index=False).agg({
            "units_sold": "sum",
            "return_units": "sum",
            "revenue": "sum",
            "unit_selling_price": "mean",
            "is_promotion": "max"
        })

        daily["net_units"] = np.maximum(0, daily["units_sold"] - daily["return_units"])

        # Construct complete Cartesian grid: all dates x all (store, product) pairs
        min_date = daily["sale_date"].min()
        max_date = daily["sale_date"].max()
        all_dates = pd.date_range(min_date, max_date, freq="D", name="demand_date")

        unique_combos = daily[["store_id", "product_id"]].drop_duplicates()
        grid = unique_combos.assign(key=1).merge(
            pd.DataFrame({"demand_date": all_dates, "key": 1}), on="key"
        ).drop(columns="key")

        # Merge daily sales into the complete grid
        merged = grid.merge(
            daily.rename(columns={"sale_date": "demand_date"}),
            on=["store_id", "product_id", "demand_date"],
            how="left"
        )

        merged["net_units"] = merged["net_units"].fillna(0).astype(int)
        merged["promo_active"] = merged["is_promotion"].fillna(False).astype(bool)

        # Forward/backward fill unit selling price per product
        median_prices = merged.groupby("product_id")["unit_selling_price"].transform("median")
        merged["avg_selling_price"] = merged["unit_selling_price"].fillna(median_prices).fillna(10.0)

        # Flag potential stockouts (e.g. 5+ consecutive days of zero sales following high demand)
        merged["stockout_incurred"] = False

        merged["demand_date"] = merged["demand_date"].dt.date
        return merged[["store_id", "product_id", "demand_date", "net_units", "promo_active", "avg_selling_price", "stockout_incurred"]]
