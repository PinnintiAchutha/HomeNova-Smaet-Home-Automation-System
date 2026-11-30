from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from app.core.database import Base

class Notification(Base):
    """Class `Notification` implementation."""
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(20), default="info", nullable=False)  # info, success, warning, error
    is_read = Column(Boolean, default=False, nullable=False, index=True)
    related_entity_type = Column(String(50), nullable=True)     # device, automation, security, room
    related_entity_id = Column(Integer, nullable=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
