from datetime import datetime, timezone
from typing import Optional, Dict, Any, List
from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.models.device import Device
from app.models.room import Room
from app.schemas.device import DeviceCreate, DeviceUpdate
from app.services.activity_service import log_activity
from app.services.security_service import evaluate_security_event_for_device

SENSOR_TYPES = {"motion_sensor", "temp_sensor", "humidity_sensor", "door_sensor"}
ACTUATOR_TYPES = {"light", "fan", "plug", "thermostat"}

DEFAULT_POWER_RATINGS = {
    "light": 15.0,
    "fan": 60.0,
    "plug": 150.0,
    "thermostat": 1200.0,
    "motion_sensor": 1.5,
    "temp_sensor": 1.0,
    "humidity_sensor": 1.0,
    "door_sensor": 0.5
}

def determine_category(device_type: str) -> str:
    """Function `determine_category` implementation."""
    return "sensor" if device_type in SENSOR_TYPES else "actuator"

def update_device_power_calc(device: Device):
    """Calculates instantaneous power in watts based on on/off and brightness."""
    if not device.is_online or not device.is_on:
        device.current_power = 0.0
    elif device.type == "light":
        device.current_power = round(device.power_rating * (device.brightness / 100.0), 2)
    else:
        device.current_power = round(device.power_rating, 2)

def create_device(db: Session, device_in: DeviceCreate) -> Device:
    """Function `create_device` implementation."""
    category = device_in.category or determine_category(device_in.type)
    power = device_in.power_rating if device_in.power_rating is not None else DEFAULT_POWER_RATINGS.get(device_in.type, 20.0)

    # Validate room if provided
    if device_in.room_id is not None:
        room = db.query(Room).filter(Room.id == device_in.room_id).first()
        if not room:
            raise HTTPException(status_code=404, detail="Specified room not found")

    device = Device(
        name=device_in.name,
        type=device_in.type,
        category=category,
        room_id=device_in.room_id,
        power_rating=power,
        is_online=True,
        is_on=False,
        brightness=100,
        target_temperature=22.0,
        current_temperature=22.0,
        current_humidity=45.0,
        motion_detected=False,
        is_open=False,
        current_power=0.0,
        last_seen=datetime.now(timezone.utc)
    )
    db.add(device)
    db.commit()
    db.refresh(device)

    log_activity(
        db=db,
        event_type="device_lifecycle",
        description=f"Added new device '{device.name}' ({device.type})",
        device_id=device.id,
        status="success"
    )
    return device

def get_devices(db: Session, room_id: Optional[int] = None, device_type: Optional[str] = None) -> List[Device]:
    """Function `get_devices` implementation."""
    query = db.query(Device)
    if room_id is not None:
        query = query.filter(Device.room_id == room_id)
    if device_type:
        query = query.filter(Device.type == device_type)
    return query.order_by(Device.id.asc()).all()

def get_device_by_id(db: Session, device_id: int) -> Device:
    """Function `get_device_by_id` implementation."""
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail=f"Device with ID {device_id} not found")
    return device

def update_device(db: Session, device_id: int, update_in: DeviceUpdate) -> Device:
    """Function `update_device` implementation."""
    device = get_device_by_id(db, device_id)
    if update_in.name is not None:
        device.name = update_in.name
    if update_in.room_id is not None:
        if update_in.room_id > 0:
            room = db.query(Room).filter(Room.id == update_in.room_id).first()
            if not room:
                raise HTTPException(status_code=404, detail="Target room not found")
            device.room_id = update_in.room_id
        else:
            device.room_id = None
    if update_in.power_rating is not None:
        device.power_rating = update_in.power_rating
        update_device_power_calc(device)
    if update_in.is_online is not None:
        device.is_online = update_in.is_online
        if not device.is_online:
            device.current_power = 0.0

    device.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(device)

    log_activity(
        db=db,
        event_type="device_lifecycle",
        description=f"Updated device configuration for '{device.name}'",
        device_id=device.id,
        status="info"
    )
    return device

def delete_device(db: Session, device_id: int) -> bool:
    """Function `delete_device` implementation."""
    device = get_device_by_id(db, device_id)
    name = device.name
    db.delete(device)
    db.commit()

    log_activity(
        db=db,
        event_type="device_lifecycle",
        description=f"Deleted device '{name}' (ID {device_id})",
        status="warning"
    )
    return True

def set_device_power_state(db: Session, device_id: int, turn_on: bool) -> Device:
    """Function `set_device_power_state` implementation."""
    device = get_device_by_id(db, device_id)
    if not device.is_online:
        raise HTTPException(status_code=400, detail=f"Device '{device.name}' is offline. Turn it online first.")
    if device.category == "sensor":
        raise HTTPException(status_code=400, detail=f"Sensor '{device.name}' cannot be switched on or off directly.")

    device.is_on = turn_on
    update_device_power_calc(device)
    device.updated_at = datetime.now(timezone.utc)
    device.last_seen = datetime.now(timezone.utc)
    db.commit()
    db.refresh(device)

    action_label = "Turned ON" if turn_on else "Turned OFF"
    log_activity(
        db=db,
        event_type="device_control",
        description=f"{action_label} {device.name}",
        device_id=device.id,
        status="success"
    )
    return device

def set_device_brightness(db: Session, device_id: int, brightness: int) -> Device:
    """Function `set_device_brightness` implementation."""
    device = get_device_by_id(db, device_id)
    if not device.is_online:
        raise HTTPException(status_code=400, detail=f"Device '{device.name}' is offline.")
    if device.type != "light":
        raise HTTPException(status_code=400, detail=f"Device '{device.name}' is not a light.")

    device.brightness = max(0, min(100, brightness))
    if device.brightness > 0 and not device.is_on:
        device.is_on = True
    elif device.brightness == 0:
        device.is_on = False

    update_device_power_calc(device)
    device.updated_at = datetime.now(timezone.utc)
    device.last_seen = datetime.now(timezone.utc)
    db.commit()
    db.refresh(device)

    log_activity(
        db=db,
        event_type="device_control",
        description=f"Adjusted brightness of {device.name} to {device.brightness}%",
        device_id=device.id,
        status="success"
    )
    return device

def set_thermostat_temperature(db: Session, device_id: int, target_temp: float) -> Device:
    """Function `set_thermostat_temperature` implementation."""
    device = get_device_by_id(db, device_id)
    if not device.is_online:
        raise HTTPException(status_code=400, detail=f"Device '{device.name}' is offline.")
    if device.type != "thermostat":
        raise HTTPException(status_code=400, detail=f"Device '{device.name}' is not a thermostat.")

    device.target_temperature = round(target_temp, 1)
    device.is_on = True
    update_device_power_calc(device)
    device.updated_at = datetime.now(timezone.utc)
    device.last_seen = datetime.now(timezone.utc)
    db.commit()
    db.refresh(device)

    log_activity(
        db=db,
        event_type="device_control",
        description=f"Set thermostat {device.name} target temperature to {device.target_temperature}°C",
        device_id=device.id,
        status="success"
    )
    return device

def simulate_device_sensor_event(
    db: Session,
    device_id: int,
    current_temp: Optional[float] = None,
    current_humidity: Optional[float] = None,
    motion_detected: Optional[bool] = None,
    is_open: Optional[bool] = None,
    is_online: Optional[bool] = None
) -> Device:
    """Function `simulate_device_sensor_event` implementation."""
    device = get_device_by_id(db, device_id)
    now = datetime.now(timezone.utc)

    if is_online is not None:
        device.is_online = is_online
        if not device.is_online:
            device.current_power = 0.0

    if current_temp is not None:
        device.current_temperature = round(current_temp, 1)

    if current_humidity is not None:
        device.current_humidity = round(current_humidity, 1)

    if motion_detected is not None:
        device.motion_detected = motion_detected
        if motion_detected:
            evaluate_security_event_for_device(db, device, "motion_detected", "Motion detected by sensor")

    if is_open is not None:
        device.is_open = is_open
        event_name = "door_opened" if is_open else "door_closed"
        evaluate_security_event_for_device(db, device, event_name, f"Door/window status changed to {'OPEN' if is_open else 'CLOSED'}")

    device.last_seen = now
    device.updated_at = now
    db.commit()
    db.refresh(device)

    return device
