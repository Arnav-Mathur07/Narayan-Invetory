import logging
from typing import Dict, Any, List, Tuple, Optional
import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from datetime import date, timedelta

from backend.app.forecasting.base import BaseForecaster
from backend.app.forecasting.baselines import NaiveForecaster, SeasonalNaiveForecaster, MovingAverageForecaster
from backend.app.forecasting.smoothing import ExponentialSmoothingForecaster
from backend.app.forecasting.ml_models import MLDemandRegressor
from backend.app.models.entities import ModelRun, ModelMetric, Forecast, Product, Store, DailyDemand

logger = logging.getLogger(__name__)

class ForecastingEngine:
    """
    Central orchestration engine for time-series demand forecasting:
    - Manages model portfolio across 5 model families
    - Conducts strict chronological backtesting
    - Ranks models by out-of-sample WAPE & MAE
    - Emits multi-horizon forecasts with confidence bounds
    """

    @classmethod
    def get_model_instances(cls) -> Dict[str, BaseForecaster]:
        return {
            "Naive": NaiveForecaster(),
            "Seasonal_Naive": SeasonalNaiveForecaster(season_length=7),
            "Moving_Average": MovingAverageForecaster(window=14),
            "Holt_Winters": ExponentialSmoothingForecaster(alpha=0.25, beta=0.05, gamma=0.20),
            "ML_Regressor": MLDemandRegressor(model_type_variant="GradientBoosting")
        }

    @classmethod
    def evaluate_all_models(cls, demand_df: pd.DataFrame, test_days: int = 14) -> List[Dict[str, Any]]:
        results = []
        models = cls.get_model_instances()
        for key, model in models.items():
            try:
                metrics = model.evaluate_chronological(demand_df, test_days=test_days)
                results.append(metrics)
            except Exception as e:
                logger.error(f"Error evaluating model {key}: {e}")
                results.append({
                    "model_name": model.name,
                    "model_type": model.model_type,
                    "horizon_days": test_days,
                    "mae": 999.0,
                    "rmse": 999.0,
                    "wape": 999.0,
                    "bias_pct": 0.0,
                    "sample_count": 0
                })
        # Sort by WAPE ascending (best accuracy first)
        results.sort(key=lambda x: x["wape"])
        return results

    @classmethod
    def fit_and_predict(
        cls,
        demand_df: pd.DataFrame,
        horizon_days: int = 30,
        model_name: str = "Auto_Best"
    ) -> Tuple[BaseForecaster, np.ndarray, np.ndarray, np.ndarray, Dict[str, Any]]:
        models = cls.get_model_instances()

        if model_name == "Auto_Best" or model_name not in models:
            eval_results = cls.evaluate_all_models(demand_df, test_days=14)
            best_model_name = eval_results[0]["model_type"]
            chosen_model = models.get(best_model_name, models["Seasonal_Naive"])
            selected_metrics = eval_results[0]
        else:
            chosen_model = models[model_name]
            selected_metrics = chosen_model.evaluate_chronological(demand_df, test_days=14)

        # Fit on full series to generate final forward forecasts
        chosen_model.fit(demand_df)
        preds, lower, upper = chosen_model.predict(horizon_days=horizon_days)

        return chosen_model, preds, lower, upper, selected_metrics

    @classmethod
    def generate_and_save_forecasts(
        cls,
        db: Session,
        store_id: int,
        product_id: int,
        horizon_days: int = 30,
        model_name: str = "Auto_Best"
    ) -> List[Forecast]:
        # Fetch demand records
        records = db.query(DailyDemand).filter(
            DailyDemand.store_id == store_id,
            DailyDemand.product_id == product_id
        ).order_by(DailyDemand.demand_date.asc()).all()

        if not records or len(records) < 14:
            logger.warning(f"Insufficient history for store {store_id}, product {product_id}")
            return []

        df = pd.DataFrame([{
            "demand_date": r.demand_date,
            "net_units": r.net_units,
            "promo_active": r.promo_active,
            "avg_selling_price": r.avg_selling_price,
            "stockout_incurred": r.stockout_incurred,
            "store_id": store_id,
            "product_id": product_id
        } for r in records])

        model_inst, preds, lower, upper, metrics = cls.fit_and_predict(
            df, horizon_days=horizon_days, model_name=model_name
        )

        last_date = df["demand_date"].max()

        # Create or update ModelRun record
        model_run = ModelRun(
            model_name=model_inst.name,
            model_type=model_inst.model_type,
            train_start_date=df["demand_date"].min(),
            train_end_date=last_date,
            test_start_date=last_date - timedelta(days=14),
            test_end_date=last_date,
            hyperparameters_json=f'{{"horizon_days": {horizon_days}, "residual_std": {round(model_inst.residual_std, 3)}}}',
            is_active=True
        )
        db.add(model_run)
        db.commit()

        # Save metric record
        metric_rec = ModelMetric(
            run_id=model_run.run_id,
            store_id=store_id,
            product_id=product_id,
            horizon_days=horizon_days,
            mae=metrics["mae"],
            rmse=metrics["rmse"],
            wape=metrics["wape"],
            bias_pct=metrics["bias_pct"],
            sample_count=metrics["sample_count"]
        )
        db.add(metric_rec)

        # Clear existing old forecasts for this store, product, horizon
        db.query(Forecast).filter(
            Forecast.store_id == store_id,
            Forecast.product_id == product_id
        ).delete()

        forecast_objs = []
        for h in range(horizon_days):
            f_date = last_date + timedelta(days=h + 1)
            f_obj = Forecast(
                run_id=model_run.run_id,
                store_id=store_id,
                product_id=product_id,
                forecast_date=f_date,
                horizon_days=horizon_days,
                predicted_demand=round(float(preds[h]), 2),
                lower_bound=round(float(lower[h]), 2),
                upper_bound=round(float(upper[h]), 2)
            )
            forecast_objs.append(f_obj)
            db.add(f_obj)

        db.commit()
        return forecast_objs
