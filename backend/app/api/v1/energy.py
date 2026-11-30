from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.energy import (
    EnergySummaryOut,
    EnergyHistoryItem,
    EnergyByRoomItem,
    EnergyByDeviceItem,
    EnergyAnalyticsOut
)
from app.services import energy_service

router = APIRouter(prefix="/energy", tags=["Energy"])

@router.get("/summary", response_model=EnergySummaryOut)
def get_energy_summary(db: Session = Depends(get_db)):
    """Function `get_energy_summary` implementation."""
    return energy_service.get_energy_summary(db)

@router.get("/history", response_model=List[EnergyHistoryItem])
def get_energy_history(db: Session = Depends(get_db)):
    """Function `get_energy_history` implementation."""
    analytics = energy_service.get_energy_analytics(db)
    return analytics.hourly

@router.get("/by-room", response_model=List[EnergyByRoomItem])
def get_energy_by_room(db: Session = Depends(get_db)):
    """Function `get_energy_by_room` implementation."""
    analytics = energy_service.get_energy_analytics(db)
    return analytics.by_room

@router.get("/by-device", response_model=List[EnergyByDeviceItem])
def get_energy_by_device(db: Session = Depends(get_db)):
    """Function `get_energy_by_device` implementation."""
    analytics = energy_service.get_energy_analytics(db)
    return analytics.by_device

@router.get("/analytics", response_model=EnergyAnalyticsOut)
def get_all_energy_analytics(db: Session = Depends(get_db)):
    """Function `get_all_energy_analytics` implementation."""
    return energy_service.get_energy_analytics(db)
