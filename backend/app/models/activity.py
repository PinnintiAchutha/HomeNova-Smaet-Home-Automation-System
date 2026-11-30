from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Text
from app.core.database import Base

class ActivityLog(Base):
    """Class `ActivityLog` implementation."""
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(50), nullable=False)  # device_control, device_lifecycle, automation_run, security_change, room_change, system
    description = Column(Text, nullable=False)
    device_id = Column(Integer, nullable=True, index=True)
    automation_id = Column(Integer, nullable=True, index=True)
    status = Column(String(20), default="success", nullable=False)  # success, warning, error, info
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
