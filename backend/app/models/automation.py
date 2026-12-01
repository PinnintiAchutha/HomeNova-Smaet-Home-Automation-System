from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class Automation(Base):
    """Class `Automation` implementation."""
    __tablename__ = "automations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False, index=True)
    description = Column(String(255), nullable=True)
    is_enabled = Column(Boolean, default=True, nullable=False)

    # Trigger type: schedule, motion_detected, temperature_threshold, door_opened, device_state, manual
    trigger_type = Column(String(50), nullable=False)
    trigger_config = Column(Text, default="{}", nullable=False)  # JSON string

    # Condition: optional JSON config (e.g. security mode condition or time range)
    condition_config = Column(Text, default="{}", nullable=False)

    # Action type: turn_on, turn_off, set_brightness, set_temperature, security_alert, notify
    action_type = Column(String(50), nullable=False)
    action_config = Column(Text, default="{}", nullable=False)  # JSON string

    last_triggered_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    executions = relationship("AutomationExecution", back_populates="automation", cascade="all, delete-orphan", order_by="desc(AutomationExecution.triggered_at)")

class AutomationExecution(Base):
    """Class `AutomationExecution` implementation."""
    __tablename__ = "automation_executions"

    id = Column(Integer, primary_key=True, index=True)
    automation_id = Column(Integer, ForeignKey("automations.id", ondelete="CASCADE"), nullable=False, index=True)
    triggered_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    status = Column(String(50), nullable=False)  # success, failed, skipped
    details = Column(Text, nullable=True)
    execution_duration_ms = Column(Float, default=0.0, nullable=False)

    automation = relationship("Automation", back_populates="executions")
