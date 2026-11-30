from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class NotificationOut(BaseModel):
    """Class `NotificationOut` implementation."""
    id: int
    title: str
    message: str
    type: str
    is_read: bool
    related_entity_type: Optional[str] = None
    related_entity_id: Optional[int] = None
    timestamp: datetime

    model_config = {"from_attributes": True}
