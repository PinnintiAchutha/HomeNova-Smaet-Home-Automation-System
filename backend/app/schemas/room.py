from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class RoomBase(BaseModel):
    """Class `RoomBase` implementation."""
    name: str = Field(..., min_length=1, max_length=100)
    floor: str = Field(default="Ground Floor", max_length=50)
    icon: str = Field(default="Home", max_length=50)

class RoomCreate(RoomBase):
    """Class `RoomCreate` implementation."""
    pass

class RoomUpdate(BaseModel):
    """Class `RoomUpdate` implementation."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    floor: Optional[str] = Field(None, max_length=50)
    icon: Optional[str] = Field(None, max_length=50)

class RoomOut(RoomBase):
    """Class `RoomOut` implementation."""
    id: int
    created_at: datetime
    updated_at: datetime
    device_count: int = 0
    active_device_count: int = 0
    temperature: Optional[float] = None

    model_config = {"from_attributes": True}
