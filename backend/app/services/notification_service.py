from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.notification import Notification

def create_notification(
    db: Session,
    title: str,
    message: str,
    type: str = "info",
    related_entity_type: str = None,
    related_entity_id: int = None
) -> Notification:
    """Create a persistent user notification."""
    notif = Notification(
        title=title,
        message=message,
        type=type,
        is_read=False,
        related_entity_type=related_entity_type,
        related_entity_id=related_entity_id,
        timestamp=datetime.now(timezone.utc)
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif
