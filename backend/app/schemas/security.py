from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class SecurityStatusOut(BaseModel):
    mode: str = Field(..., description="disarmed, armed_stay, armed_away")
    door_sensors_open: int = 0
    total_door_sensors: int = 0
    motion_sensors_active: int = 0
    total_motion_sensors: int = 0
    recent_alerts_count: int = 0
    is_alarm_triggered: bool = False
    last_event_time: Optional[datetime] = None

class SecurityArmRequest(BaseModel):
    mode: str = Field(..., description="disarmed, armed_stay, armed_away")
    pin: Optional[str] = None

class SecurityEventOut(BaseModel):
    id: int
    event_type: str
    device_id: Optional[int] = None
    severity: str
    message: str
    security_mode_at_time: str
    timestamp: datetime

    model_config = {"from_attributes": True}
