from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class ActivityLogOut(BaseModel):
    """Class `ActivityLogOut` implementation."""
    id: int
    event_type: str
    description: str
    device_id: Optional[int] = None
    automation_id: Optional[int] = None
    status: str
    timestamp: datetime

    model_config = {"from_attributes": True}
