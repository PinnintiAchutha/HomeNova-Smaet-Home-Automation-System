import os
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    """Class `Settings` implementation."""
    PROJECT_NAME: str = "HomeNova"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./homenova.db")
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000"
    ]
    DEFAULT_TIMEZONE: str = "UTC"
    DEFAULT_ENERGY_TARIFF: float = 0.15  # USD per kWh
    DEFAULT_SIMULATION_INTERVAL: int = 5  # seconds
    SIMULATION_ENABLED_BY_DEFAULT: bool = True

    model_config = {
        "env_file": ".env",
        "case_sensitive": True
    }

settings = Settings()
