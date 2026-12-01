import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.api.v1 import api_router
from app.services.device_simulator import simulator
from app.models.device import Device
import sys
import os

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("homenova")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Create tables
    logger.info("Initializing HomeNova Database schema...")
    Base.metadata.create_all(bind=engine)

    # Automatically seed initial data if database is fresh
    db = SessionLocal()
    try:
        count = db.query(Device).count()
        if count == 0:
            logger.info("Fresh database detected. Seeding default demo data...")
            # Import seed function
            root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
            scripts_dir = os.path.join(root_dir, "scripts")
            if scripts_dir not in sys.path:
                sys.path.insert(0, scripts_dir)
            try:
                from seed import seed_database
                seed_database()
                logger.info("Demo data successfully seeded.")
            except Exception as e:
                logger.error(f"Error seeding database: {e}", exc_info=True)
    finally:
        db.close()

    # Start Device Simulator
    if settings.SIMULATION_ENABLED_BY_DEFAULT:
        simulator.start(interval=settings.DEFAULT_SIMULATION_INTERVAL)

    yield

    # Shutdown: Stop simulator
    simulator.stop()
    logger.info("HomeNova application shutdown completed.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="HomeNova - Modern Smart Home Automation Backend API",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handlers for clean error reporting
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.errors(),
            "message": "Validation error in request parameters or body"
        }
    )

@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "message": "An internal server error occurred.",
            "detail": str(exc)
        }
    )

# Include v1 router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    """Function `root` implementation."""
    return {
        "service": "HomeNova Smart Home API",
        "version": settings.VERSION,
        "docs_url": "/docs",
        "api_v1": settings.API_V1_STR,
        "status": "operational"
    }
