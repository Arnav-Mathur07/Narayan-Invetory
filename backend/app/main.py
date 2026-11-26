import logging
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from backend.app.core.config import settings
from backend.app.core.database import Base, engine, SessionLocal
from backend.app.api.v1.api import api_router
from backend.app.preprocessing.seeder import seed_database
from backend.app.optimization.inventory import InventoryOptimizer
from backend.app.allocation.rebalancer import MultiStoreAllocationEngine

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure tables exist and seed demo data if empty
    logger.info("Initializing database schema...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        from backend.app.models.entities import Store, InventoryRecommendation
        store_count = db.query(Store).count()
        if store_count == 0:
            logger.info("Database empty. Seeding initial retail dataset...")
            seed_database(db, num_days=180, force=False)
        rec_count = db.query(InventoryRecommendation).count()
        if rec_count == 0:
            logger.info("Computing initial inventory optimization & transfer rebalancing...")
            InventoryOptimizer.optimize_all_inventory(db)
            MultiStoreAllocationEngine.generate_transfer_recommendations(db)
    except Exception as e:
        logger.error(f"Error during startup seeding/optimization: {e}")
    finally:
        db.close()
    yield
    # Shutdown logic if any
    logger.info("Application shutdown complete.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Production-grade AI Multi-Store Demand Forecasting & Inventory Optimization Platform.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.url.path}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please contact the administrator."}
    )

@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "database": "connected"
    }

# Mount API V1
app.include_router(api_router, prefix=settings.API_V1_STR)

# Mount website static landing page
website_dir = Path(__file__).resolve().parent.parent.parent / "website"
if website_dir.exists():
    app.mount("/website", StaticFiles(directory=str(website_dir), html=True), name="static_website")

# Mount frontend static distribution if built
frontend_dist_dir = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if frontend_dist_dir.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dist_dir), html=True), name="static_frontend")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
