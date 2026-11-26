from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
import pandas as pd

from backend.app.core.database import get_db
from backend.app.models.entities import Forecast, Product, Store, DailyDemand, ModelMetric, ModelRun
from backend.app.schemas.common import (
    ForecastGenerateRequest, ForecastItem, ModelMetricResponse
)
from backend.app.forecasting.engine import ForecastingEngine

router = APIRouter()

@router.post("/generate", response_model=List[ForecastItem])
def generate_forecasts(
    req: ForecastGenerateRequest,
    db: Session = Depends(get_db)
):
    target_store_id = req.store_id or 1
    target_product_id = req.product_id or 1
    horizon = req.horizon_days
    model_name = req.model_name or "Auto_Best"

    # If product_id is specified, generate for that product
    if req.product_id:
        forecast_objs = ForecastingEngine.generate_and_save_forecasts(
            db=db,
            store_id=target_store_id,
            product_id=target_product_id,
            horizon_days=horizon,
            model_name=model_name
        )
    else:
        # Generate for all products in the store
        products = db.query(Product).all()
        forecast_objs = []
        for p in products:
            fcs = ForecastingEngine.generate_and_save_forecasts(
                db=db,
                store_id=target_store_id,
                product_id=p.product_id,
                horizon_days=horizon,
                model_name=model_name
            )
            forecast_objs.extend(fcs)

    # Attach names
    store_map = {s.store_id: s.name for s in db.query(Store).all()}
    prod_map = {p.product_id: p.name for p in db.query(Product).all()}

    output = []
    for f in forecast_objs:
        output.append(ForecastItem(
            forecast_id=f.forecast_id,
            store_id=f.store_id,
            product_id=f.product_id,
            product_name=prod_map.get(f.product_id, ""),
            store_name=store_map.get(f.store_id, ""),
            forecast_date=f.forecast_date,
            horizon_days=f.horizon_days,
            predicted_demand=f.predicted_demand,
            lower_bound=f.lower_bound,
            upper_bound=f.upper_bound
        ))
    return output

@router.get("", response_model=List[ForecastItem])
def get_forecasts(
    store_id: Optional[int] = None,
    product_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Forecast)
    if store_id:
        query = query.filter(Forecast.store_id == store_id)
    if product_id:
        query = query.filter(Forecast.product_id == product_id)

    forecasts = query.order_by(Forecast.forecast_date.asc()).all()

    store_map = {s.store_id: s.name for s in db.query(Store).all()}
    prod_map = {p.product_id: p.name for p in db.query(Product).all()}

    return [
        ForecastItem(
            forecast_id=f.forecast_id,
            store_id=f.store_id,
            product_id=f.product_id,
            product_name=prod_map.get(f.product_id, ""),
            store_name=store_map.get(f.store_id, ""),
            forecast_date=f.forecast_date,
            horizon_days=f.horizon_days,
            predicted_demand=f.predicted_demand,
            lower_bound=f.lower_bound,
            upper_bound=f.upper_bound
        ) for f in forecasts
    ]

@router.get("/performance", response_model=List[ModelMetricResponse])
def get_model_performance(
    store_id: Optional[int] = None,
    product_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """
    Returns comparative evaluation metrics across all 5 forecasting models
    tested on genuine held-out historical data.
    """
    target_store = store_id or 1
    target_prod = product_id or 1

    # Load series from db
    records = db.query(DailyDemand).filter(
        DailyDemand.store_id == target_store,
        DailyDemand.product_id == target_prod
    ).order_by(DailyDemand.demand_date.asc()).all()

    if not records or len(records) < 14:
        return []

    df = pd.DataFrame([{
        "demand_date": r.demand_date,
        "net_units": r.net_units,
        "promo_active": r.promo_active,
        "avg_selling_price": r.avg_selling_price,
        "stockout_incurred": r.stockout_incurred,
        "store_id": target_store,
        "product_id": target_prod
    } for r in records])

    # Run chronological comparison across all 5 models
    eval_results = ForecastingEngine.evaluate_all_models(df, test_days=14)

    return [
        ModelMetricResponse(
            model_name=res["model_name"],
            model_type=res["model_type"],
            horizon_days=res["horizon_days"],
            mae=res["mae"],
            rmse=res["rmse"],
            wape=res["wape"],
            bias_pct=res["bias_pct"],
            sample_count=res["sample_count"]
        ) for res in eval_results
    ]
