from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

class DeviceBase(BaseModel):
    """Class `DeviceBase` implementation."""
    name: str = Field(..., min_length=1, max_length=100)
    type: str = Field(..., description="light, fan, plug, thermostat, motion_sensor, temp_sensor, humidity_sensor, door_sensor")
    category: Optional[str] = Field(default=None, description="actuator or sensor")
    room_id: Optional[int] = None
    power_rating: Optional[float] = Field(default=40.0, ge=0.0)

class DeviceCreate(DeviceBase):
    """Class `DeviceCreate` implementation."""
    pass

class DeviceUpdate(BaseModel):
    """Class `DeviceUpdate` implementation."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    room_id: Optional[int] = None
    power_rating: Optional[float] = Field(None, ge=0.0)
    is_online: Optional[bool] = None

class DeviceOut(DeviceBase):
    """Class `DeviceOut` implementation."""
    id: int
    is_online: bool
    is_on: bool
    brightness: int
    target_temperature: float
    current_temperature: float
    current_humidity: float
    motion_detected: bool
    is_open: bool
    current_power: float
    last_seen: datetime
    created_at: datetime
    updated_at: datetime
    room_name: Optional[str] = None

    model_config = {"from_attributes": True}

class BrightnessRequest(BaseModel):
    """Class `BrightnessRequest` implementation."""
    brightness: int = Field(..., ge=0, le=100)

class ThermostatRequest(BaseModel):
    """Class `ThermostatRequest` implementation."""
    target_temperature: float = Field(..., ge=16.0, le=32.0)

class SensorSimulateRequest(BaseModel):
    """Class `SensorSimulateRequest` implementation."""
    current_temperature: Optional[float] = Field(None, ge=-10.0, le=55.0)
    current_humidity: Optional[float] = Field(None, ge=0.0, le=100.0)
    motion_detected: Optional[bool] = None
    is_open: Optional[bool] = None
    is_online: Optional[bool] = None
