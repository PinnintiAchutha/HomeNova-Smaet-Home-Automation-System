from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.notification import Notification
from app.schemas.notification import NotificationOut

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.get("", response_model=List[NotificationOut])
def get_notifications(
    unread_only: bool = False,
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Function `get_notifications` implementation."""
    query = db.query(Notification)
    if unread_only:
        query = query.filter(Notification.is_read == False)
    return query.order_by(Notification.timestamp.desc()).limit(limit).all()

@router.post("/{notification_id}/read", response_model=NotificationOut)
def mark_notification_read(notification_id: int, db: Session = Depends(get_db)):
    """Function `mark_notification_read` implementation."""
    notif = db.query(Notification).filter(Notification.id == notification_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif

@router.post("/read-all")
def mark_all_notifications_read(db: Session = Depends(get_db)):
    """Function `mark_all_notifications_read` implementation."""
    updated_count = db.query(Notification).filter(Notification.is_read == False).update({"is_read": True})
    db.commit()
    return {"message": f"Marked {updated_count} notification(s) as read"}

@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def clear_all_notifications(db: Session = Depends(get_db)):
    """Function `clear_all_notifications` implementation."""
    db.query(Notification).delete()
    db.commit()
    return None
