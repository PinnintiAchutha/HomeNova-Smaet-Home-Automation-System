from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.activity import ActivityLog
from app.schemas.activity import ActivityLogOut

router = APIRouter(prefix="/activity", tags=["Activity"])

@router.get("", response_model=List[ActivityLogOut])
def get_activity_logs(
    event_type: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """Function `get_activity_logs` implementation."""
    query = db.query(ActivityLog)
    if event_type:
        query = query.filter(ActivityLog.event_type == event_type)
    if status:
        query = query.filter(ActivityLog.status == status)
    return query.order_by(ActivityLog.timestamp.desc()).limit(limit).all()
