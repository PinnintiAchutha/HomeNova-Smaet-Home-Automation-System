from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.activity import ActivityLog

def log_activity(
    db: Session,
    event_type: str,
    description: str,
    device_id: int = None,
    automation_id: int = None,
    status: str = "success"
) -> ActivityLog:
    """Create an activity log entry."""
    entry = ActivityLog(
        event_type=event_type,
        description=description,
        device_id=device_id,
        automation_id=automation_id,
        status=status,
        timestamp=datetime.now(timezone.utc)
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
