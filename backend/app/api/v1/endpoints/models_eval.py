from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from backend.app.core.database import get_db
from backend.app.core.config import settings
from backend.app.models.entities import ModelRun, ModelMetric

router = APIRouter()

class SystemSettingsSchema(BaseModel):
    service_level: float
    default_horizon_days: int
    default_lead_time_days: int
    holding_cost_rate: float
    stockout_penalty_rate: float

@router.get("/models")
def get_registered_models():
    return [
        {
            "model_id": "Naive",
            "name": "Naive Baseline",
            "category": "Baseline",
            "description": "Predicts future demand using the latest observed daily demand value.",
            "is_machine_learning": False
        },
        {
            "model_id": "Seasonal_Naive",
            "name": "Seasonal Naive (7-Day)",
            "category": "Baseline",
            "description": "Repeats the preceding 7-day weekly demand cycle forward in time.",
            "is_machine_learning": False
        },
        {
            "model_id": "Moving_Average",
            "name": "Rolling Moving Average (14-Day)",
            "category": "Statistical",
            "description": "Calculates the rolling average over a 14-day trailing historical window.",
            "is_machine_learning": False
        },
        {
            "model_id": "Holt_Winters",
            "name": "Holt-Winters Exponential Smoothing",
            "category": "Statistical",
            "description": "Additive exponential smoothing decomposing demand into Level, Trend, and Weekly Seasonality.",
            "is_machine_learning": False
        },
        {
            "model_id": "ML_Regressor",
            "name": "Gradient Boosted Tree Regressor",
            "category": "Machine Learning",
            "description": "Trained on leak-free lag features (1,2,3,7,14,21,28), rolling window statistics, and calendar features.",
            "is_machine_learning": True
        }
    ]

@router.get("/settings", response_model=SystemSettingsSchema)
def get_system_settings():
    return SystemSettingsSchema(
        service_level=settings.DEFAULT_SERVICE_LEVEL,
        default_horizon_days=settings.DEFAULT_FORECAST_HORIZON,
        default_lead_time_days=settings.DEFAULT_LEAD_TIME_DAYS,
        holding_cost_rate=settings.HOLDING_COST_RATE,
        stockout_penalty_rate=settings.STOCKOUT_PENALTY_RATE
    )

@router.post("/settings", response_model=SystemSettingsSchema)
def update_system_settings(body: SystemSettingsSchema):
    settings.DEFAULT_SERVICE_LEVEL = body.service_level
    settings.DEFAULT_FORECAST_HORIZON = body.default_horizon_days
    settings.DEFAULT_LEAD_TIME_DAYS = body.default_lead_time_days
    settings.HOLDING_COST_RATE = body.holding_cost_rate
    settings.STOCKOUT_PENALTY_RATE = body.stockout_penalty_rate
    return body
