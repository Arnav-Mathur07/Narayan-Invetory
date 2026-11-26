from fastapi import APIRouter

from backend.app.api.v1.endpoints import (
    dashboard, stores, products, forecasts, inventory, transfers, data, models_eval
)

api_router = APIRouter()

api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(stores.router, prefix="/stores", tags=["Stores"])
api_router.include_router(products.router, prefix="/products", tags=["Products"])
api_router.include_router(forecasts.router, prefix="/forecasts", tags=["Forecasting"])
api_router.include_router(inventory.router, prefix="/inventory", tags=["Inventory Optimization"])
api_router.include_router(transfers.router, prefix="/transfers", tags=["Multi-Store Allocation"])
api_router.include_router(data.router, prefix="/data", tags=["Data Pipeline"])
api_router.include_router(models_eval.router, prefix="", tags=["Models & Settings"])
