import os
from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent.parent.parent
DATA_DIR = BASE_DIR / "data"

class Settings(BaseModel):
    PROJECT_NAME: str = "E-Commerce Multi-Store Demand Forecasting & Inventory Optimizer"
    API_V1_STR: str = "/api/v1"
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/inventory_optimizer.db")
    DEFAULT_SERVICE_LEVEL: float = 0.95
    DEFAULT_FORECAST_HORIZON: int = 30
    DEFAULT_LEAD_TIME_DAYS: int = 7
    HOLDING_COST_RATE: float = 0.20  # 20% annual holding cost rate
    STOCKOUT_PENALTY_RATE: float = 0.50 # 50% margin loss penalty

settings = Settings()
