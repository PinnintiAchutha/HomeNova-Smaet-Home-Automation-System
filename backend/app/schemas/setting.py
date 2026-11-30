from typing import Optional, Dict, Any
from pydantic import BaseModel, Field

class AppSettingOut(BaseModel):
    """Class `AppSettingOut` implementation."""
    id: int
    key: str
    value: str
    description: Optional[str] = None

    model_config = {"from_attributes": True}

class SettingsBundle(BaseModel):
    """Class `SettingsBundle` implementation."""
    home_name: str = "HomeNova Sanctuary"
    timezone: str = "UTC"
    energy_tariff: float = 0.15
    simulation_interval: int = 5
    simulation_enabled: bool = True
    security_mode: str = "disarmed"
    notifications_enabled: bool = True
    temp_unit: str = "C"

class SettingsUpdate(BaseModel):
    """Class `SettingsUpdate` implementation."""
    home_name: Optional[str] = Field(None, min_length=1, max_length=100)
    timezone: Optional[str] = Field(None, max_length=50)
    energy_tariff: Optional[float] = Field(None, ge=0.01, le=5.0)
    simulation_interval: Optional[int] = Field(None, ge=2, le=60)
    simulation_enabled: Optional[bool] = None
    security_mode: Optional[str] = None
    notifications_enabled: Optional[bool] = None
    temp_unit: Optional[str] = None
