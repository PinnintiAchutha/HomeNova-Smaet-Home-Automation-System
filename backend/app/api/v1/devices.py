from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.device import Device
from app.models.room import Room
from app.schemas.device import (
    DeviceCreate,
    DeviceUpdate,
    DeviceOut,
    BrightnessRequest,
    ThermostatRequest,
    SensorSimulateRequest
)
from app.services import device_service
from app.services.automation_engine import trigger_automations_by_event

router = APIRouter(prefix="/devices", tags=["Devices"])

def enrich_device_out(device: Device, db: Session) -> DeviceOut:
    """Function `enrich_device_out` implementation."""
    room_name = None
    if device.room_id:
        room = db.query(Room).filter(Room.id == device.room_id).first()
        if room:
            room_name = room.name
    
    d_out = DeviceOut.model_validate(device)
    d_out.room_name = room_name
    return d_out

@router.get("", response_model=List[DeviceOut])
def get_devices(
    room_id: Optional[int] = None,
    category: Optional[str] = None,
    type: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Function `get_devices` implementation."""
    query = db.query(Device)
    if room_id is not None:
        query = query.filter(Device.room_id == room_id)
    if category:
        query = query.filter(Device.category == category)
    if type:
        query = query.filter(Device.type == type)
    if search:
        query = query.filter(Device.name.ilike(f"%{search}%"))

    devices = query.order_by(Device.id.asc()).all()
    return [enrich_device_out(d, db) for d in devices]

@router.post("", response_model=DeviceOut, status_code=status.HTTP_201_CREATED)
def create_device(device_in: DeviceCreate, db: Session = Depends(get_db)):
    """Function `create_device` implementation."""
    dev = device_service.create_device(db, device_in)
    return enrich_device_out(dev, db)

@router.get("/{device_id}", response_model=DeviceOut)
def get_device(device_id: int, db: Session = Depends(get_db)):
    """Function `get_device` implementation."""
    dev = device_service.get_device_by_id(db, device_id)
    return enrich_device_out(dev, db)

@router.patch("/{device_id}", response_model=DeviceOut)
def update_device(device_id: int, device_in: DeviceUpdate, db: Session = Depends(get_db)):
    """Function `update_device` implementation."""
    dev = device_service.update_device(db, device_id, device_in)
    return enrich_device_out(dev, db)

@router.delete("/{device_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_device(device_id: int, db: Session = Depends(get_db)):
    """Function `delete_device` implementation."""
    device_service.delete_device(db, device_id)
    return None

@router.post("/{device_id}/turn-on", response_model=DeviceOut)
def turn_on_device(device_id: int, db: Session = Depends(get_db)):
    """Function `turn_on_device` implementation."""
    dev = device_service.set_device_power_state(db, device_id, turn_on=True)
    trigger_automations_by_event(db, "device_state", {"device_id": dev.id, "state": "on"})
    return enrich_device_out(dev, db)

@router.post("/{device_id}/turn-off", response_model=DeviceOut)
def turn_off_device(device_id: int, db: Session = Depends(get_db)):
    """Function `turn_off_device` implementation."""
    dev = device_service.set_device_power_state(db, device_id, turn_on=False)
    trigger_automations_by_event(db, "device_state", {"device_id": dev.id, "state": "off"})
    return enrich_device_out(dev, db)

@router.post("/{device_id}/brightness", response_model=DeviceOut)
def set_brightness(device_id: int, req: BrightnessRequest, db: Session = Depends(get_db)):
    """Function `set_brightness` implementation."""
    dev = device_service.set_device_brightness(db, device_id, req.brightness)
    trigger_automations_by_event(db, "device_state", {"device_id": dev.id, "state": "on" if dev.is_on else "off"})
    return enrich_device_out(dev, db)

@router.post("/{device_id}/thermostat", response_model=DeviceOut)
def set_thermostat(device_id: int, req: ThermostatRequest, db: Session = Depends(get_db)):
    """Function `set_thermostat` implementation."""
    dev = device_service.set_thermostat_temperature(db, device_id, req.target_temperature)
    return enrich_device_out(dev, db)

@router.post("/{device_id}/simulate", response_model=DeviceOut)
def simulate_sensor(device_id: int, req: SensorSimulateRequest, db: Session = Depends(get_db)):
    """Function `simulate_sensor` implementation."""
    dev = device_service.simulate_device_sensor_event(
        db=db,
        device_id=device_id,
        current_temp=req.current_temperature,
        current_humidity=req.current_humidity,
        motion_detected=req.motion_detected,
        is_open=req.is_open,
        is_online=req.is_online
    )

    if req.motion_detected is True:
        trigger_automations_by_event(db, "motion_detected", {"device_id": dev.id, "motion": True})
    if req.is_open is not None:
        trigger_automations_by_event(db, "door_opened", {"device_id": dev.id, "is_open": req.is_open})
    if req.current_temperature is not None:
        trigger_automations_by_event(db, "temperature_threshold", {"device_id": dev.id, "current_temperature": req.current_temperature})

    return enrich_device_out(dev, db)
