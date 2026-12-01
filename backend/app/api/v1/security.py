from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.security import SecurityEvent
from app.schemas.security import (
    SecurityStatusOut,
    SecurityArmRequest,
    SecurityEventOut
)
from app.services import security_service

router = APIRouter(prefix="/security", tags=["Security"])

@router.get("/status", response_model=SecurityStatusOut)
def get_security_status(db: Session = Depends(get_db)):
    """Function `get_security_status` implementation."""
    return security_service.get_security_status_data(db)

@router.post("/arm", response_model=SecurityStatusOut)
def arm_security(req: SecurityArmRequest, db: Session = Depends(get_db)):
    """Function `arm_security` implementation."""
    security_service.set_security_mode(db, req.mode)
    return security_service.get_security_status_data(db)

@router.post("/disarm", response_model=SecurityStatusOut)
def disarm_security(db: Session = Depends(get_db)):
    """Function `disarm_security` implementation."""
    security_service.set_security_mode(db, "disarmed")
    return security_service.get_security_status_data(db)

@router.get("/events", response_model=List[SecurityEventOut])
def get_security_events(
    severity: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """Function `get_security_events` implementation."""
    query = db.query(SecurityEvent)
    if severity:
        query = query.filter(SecurityEvent.severity == severity)
    return query.order_by(SecurityEvent.timestamp.desc()).limit(limit).all()
