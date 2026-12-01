from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Device(Base):
    """Class `Device` implementation."""
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    type = Column(String(50), nullable=False, index=True)
    # category: 'actuator' (light, fan, plug, thermostat) or 'sensor' (motion_sensor, temp_sensor, humidity_sensor, door_sensor)
    category = Column(String(50), nullable=False, default="actuator")
    room_id = Column(Integer, ForeignKey("rooms.id", ondelete="SET NULL"), nullable=True, index=True)
    is_online = Column(Boolean, default=True, nullable=False)

    # Actuator states
    is_on = Column(Boolean, default=False, nullable=False)
    brightness = Column(Integer, default=100, nullable=False)  # 0 to 100 for lights
    target_temperature = Column(Float, default=22.0, nullable=False)  # For thermostat
    
    # Sensor states & metrics
    current_temperature = Column(Float, default=22.0, nullable=False)  # Temp reading (°C)
    current_humidity = Column(Float, default=45.0, nullable=False)      # Humidity reading (%)
    motion_detected = Column(Boolean, default=False, nullable=False)    # Motion reading
    is_open = Column(Boolean, default=False, nullable=False)            # Door/window sensor state

    # Power metrics (watts)
    power_rating = Column(Float, default=40.0, nullable=False)          # Wattage when operating
    current_power = Column(Float, default=0.0, nullable=False)          # Instantaneous watts draw

    last_seen = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    room = relationship("Room", back_populates="devices")
