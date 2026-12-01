from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from app.core.database import Base

class SecurityEvent(Base):
    """Class `SecurityEvent` implementation."""
    __tablename__ = "security_events"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(50), nullable=False)  # motion_detected, door_opened, armed_away, armed_stay, disarmed, alarm_triggered
    device_id = Column(Integer, ForeignKey("devices.id", ondelete="SET NULL"), nullable=True, index=True)
    severity = Column(String(20), default="info", nullable=False)  # info, warning, critical
    message = Column(Text, nullable=False)
    security_mode_at_time = Column(String(20), default="disarmed", nullable=False)  # disarmed, armed_stay, armed_away
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
