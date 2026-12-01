from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.room import Room
from app.models.device import Device
from app.schemas.room import RoomCreate, RoomUpdate, RoomOut
from app.schemas.device import DeviceOut
from app.services.activity_service import log_activity

router = APIRouter(prefix="/rooms", tags=["Rooms"])

def build_room_out(room: Room, db: Session) -> RoomOut:
    """Function `build_room_out` implementation."""
    devices = db.query(Device).filter(Device.room_id == room.id).all()
    device_count = len(devices)
    active_count = sum(1 for d in devices if d.is_online and (d.is_on or d.current_power > 0 or d.motion_detected))

    # Room temperature reading from sensor/thermostat
    temp = None
    temp_device = next((d for d in devices if d.type in ["temp_sensor", "thermostat"] and d.is_online), None)
    if temp_device:
        temp = temp_device.current_temperature

    return RoomOut(
        id=room.id,
        name=room.name,
        floor=room.floor,
        icon=room.icon,
        created_at=room.created_at,
        updated_at=room.updated_at,
        device_count=device_count,
        active_device_count=active_count,
        temperature=temp
    )

@router.get("", response_model=List[RoomOut])
def get_rooms(db: Session = Depends(get_db)):
    """Function `get_rooms` implementation."""
    rooms = db.query(Room).order_by(Room.id.asc()).all()
    return [build_room_out(r, db) for r in rooms]

@router.post("", response_model=RoomOut, status_code=status.HTTP_201_CREATED)
def create_room(room_in: RoomCreate, db: Session = Depends(get_db)):
    """Function `create_room` implementation."""
    existing = db.query(Room).filter(Room.name == room_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"A room named '{room_in.name}' already exists.")

    room = Room(name=room_in.name, floor=room_in.floor, icon=room_in.icon)
    db.add(room)
    db.commit()
    db.refresh(room)

    log_activity(db, "room_change", f"Created new room: {room.name}", status="success")
    return build_room_out(room, db)

@router.get("/{room_id}")
def get_room(room_id: int, db: Session = Depends(get_db)):
    """Function `get_room` implementation."""
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    devices = db.query(Device).filter(Device.room_id == room_id).all()
    devices_out = []
    for d in devices:
        d_dict = DeviceOut.model_validate(d).model_dump()
        d_dict["room_name"] = room.name
        devices_out.append(d_dict)

    room_out = build_room_out(room, db).model_dump()
    room_out["devices"] = devices_out
    return room_out

@router.patch("/{room_id}", response_model=RoomOut)
def update_room(room_id: int, room_in: RoomUpdate, db: Session = Depends(get_db)):
    """Function `update_room` implementation."""
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    if room_in.name is not None and room_in.name != room.name:
        existing = db.query(Room).filter(Room.name == room_in.name).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"A room named '{room_in.name}' already exists.")
        room.name = room_in.name

    if room_in.floor is not None:
        room.floor = room_in.floor
    if room_in.icon is not None:
        room.icon = room_in.icon

    db.commit()
    db.refresh(room)
    log_activity(db, "room_change", f"Updated room configuration for {room.name}", status="info")
    return build_room_out(room, db)

@router.delete("/{room_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_room(room_id: int, db: Session = Depends(get_db)):
    """Function `delete_room` implementation."""
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    # Safety constraint: Do not delete if room still has devices
    device_count = db.query(Device).filter(Device.room_id == room_id).count()
    if device_count > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete '{room.name}' because it contains {device_count} device(s). Please reassign or delete them first."
        )

    name = room.name
    db.delete(room)
    db.commit()
    log_activity(db, "room_change", f"Deleted room: {name}", status="warning")
    return None
