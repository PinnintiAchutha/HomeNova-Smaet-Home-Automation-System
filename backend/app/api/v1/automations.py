import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.automation import Automation, AutomationExecution
from app.schemas.automation import (
    AutomationCreate,
    AutomationUpdate,
    AutomationOut,
    AutomationExecutionOut
)
from app.services.automation_engine import run_automation, parse_config
from app.services.activity_service import log_activity

router = APIRouter(prefix="/automations", tags=["Automations"])

def to_automation_out(auto: Automation) -> AutomationOut:
    """Function `to_automation_out` implementation."""
    return AutomationOut(
        id=auto.id,
        name=auto.name,
        description=auto.description,
        is_enabled=auto.is_enabled,
        trigger_type=auto.trigger_type,
        trigger_config=parse_config(auto.trigger_config),
        condition_config=parse_config(auto.condition_config),
        action_type=auto.action_type,
        action_config=parse_config(auto.action_config),
        last_triggered_at=auto.last_triggered_at,
        created_at=auto.created_at,
        updated_at=auto.updated_at
    )

@router.get("", response_model=List[AutomationOut])
def get_automations(db: Session = Depends(get_db)):
    """Function `get_automations` implementation."""
    automations = db.query(Automation).order_by(Automation.id.asc()).all()
    return [to_automation_out(a) for a in automations]

@router.post("", response_model=AutomationOut, status_code=status.HTTP_201_CREATED)
def create_automation(auto_in: AutomationCreate, db: Session = Depends(get_db)):
    """Function `create_automation` implementation."""
    auto = Automation(
        name=auto_in.name,
        description=auto_in.description,
        is_enabled=auto_in.is_enabled,
        trigger_type=auto_in.trigger_type,
        trigger_config=json.dumps(auto_in.trigger_config),
        condition_config=json.dumps(auto_in.condition_config or {}),
        action_type=auto_in.action_type,
        action_config=json.dumps(auto_in.action_config)
    )
    db.add(auto)
    db.commit()
    db.refresh(auto)

    log_activity(db, "automation_run", f"Created automation rule: '{auto.name}'", automation_id=auto.id, status="success")
    return to_automation_out(auto)

@router.get("/{automation_id}", response_model=AutomationOut)
def get_automation(automation_id: int, db: Session = Depends(get_db)):
    """Function `get_automation` implementation."""
    auto = db.query(Automation).filter(Automation.id == automation_id).first()
    if not auto:
        raise HTTPException(status_code=404, detail="Automation not found")
    return to_automation_out(auto)

@router.patch("/{automation_id}", response_model=AutomationOut)
def update_automation(automation_id: int, auto_in: AutomationUpdate, db: Session = Depends(get_db)):
    """Function `update_automation` implementation."""
    auto = db.query(Automation).filter(Automation.id == automation_id).first()
    if not auto:
        raise HTTPException(status_code=404, detail="Automation not found")

    if auto_in.name is not None:
        auto.name = auto_in.name
    if auto_in.description is not None:
        auto.description = auto_in.description
    if auto_in.is_enabled is not None:
        auto.is_enabled = auto_in.is_enabled
    if auto_in.trigger_type is not None:
        auto.trigger_type = auto_in.trigger_type
    if auto_in.trigger_config is not None:
        auto.trigger_config = json.dumps(auto_in.trigger_config)
    if auto_in.condition_config is not None:
        auto.condition_config = json.dumps(auto_in.condition_config)
    if auto_in.action_type is not None:
        auto.action_type = auto_in.action_type
    if auto_in.action_config is not None:
        auto.action_config = json.dumps(auto_in.action_config)

    db.commit()
    db.refresh(auto)
    log_activity(db, "automation_run", f"Updated automation rule '{auto.name}'", automation_id=auto.id, status="info")
    return to_automation_out(auto)

@router.delete("/{automation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_automation(automation_id: int, db: Session = Depends(get_db)):
    """Function `delete_automation` implementation."""
    auto = db.query(Automation).filter(Automation.id == automation_id).first()
    if not auto:
        raise HTTPException(status_code=404, detail="Automation not found")

    name = auto.name
    db.delete(auto)
    db.commit()
    log_activity(db, "automation_run", f"Deleted automation: '{name}'", status="warning")
    return None

@router.post("/{automation_id}/execute", response_model=AutomationExecutionOut)
def execute_automation_manually(automation_id: int, db: Session = Depends(get_db)):
    """Function `execute_automation_manually` implementation."""
    auto = db.query(Automation).filter(Automation.id == automation_id).first()
    if not auto:
        raise HTTPException(status_code=404, detail="Automation not found")

    exec_record = run_automation(db, auto, is_manual=True)
    return exec_record

@router.get("/{automation_id}/history", response_model=List[AutomationExecutionOut])
def get_automation_history(automation_id: int, db: Session = Depends(get_db)):
    """Function `get_automation_history` implementation."""
    auto = db.query(Automation).filter(Automation.id == automation_id).first()
    if not auto:
        raise HTTPException(status_code=404, detail="Automation not found")

    records = db.query(AutomationExecution).filter(
        AutomationExecution.automation_id == automation_id
    ).order_by(AutomationExecution.triggered_at.desc()).limit(50).all()
    return records
