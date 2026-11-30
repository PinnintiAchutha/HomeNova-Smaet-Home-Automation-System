from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel
from app.schemas.room import RoomOut
from app.schemas.device import DeviceOut
from app.schemas.security import SecurityStatusOut
from app.schemas.energy import EnergySummaryOut

class DashboardSummaryOut(BaseModel):
    """Class `DashboardSummaryOut` implementation."""
    home_name: str
    current_time: datetime
    total_devices: int
    online_devices: int
    lights_on: int
    active_automations: int
    energy: EnergySummaryOut
    security: SecurityStatusOut
    recent_rooms: List[RoomOut]
    featured_devices: List[DeviceOut]
    unread_notifications_count: int
