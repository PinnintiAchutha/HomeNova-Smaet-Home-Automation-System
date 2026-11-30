from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.device import Device
from app.models.room import Room
from app.models.automation import Automation
from app.models.notification import Notification
from app.models.setting import AppSetting
from app.schemas.dashboard import DashboardSummaryOut
from app.api.v1.rooms import build_room_out
from app.api.v1.devices import enrich_device_out
from app.services import energy_service, security_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary", response_model=DashboardSummaryOut)
def get_dashboard_summary(db: Session = Depends(get_db)):
    # Home name
    """Function `get_dashboard_summary` implementation."""
    setting = db.query(AppSetting).filter(AppSetting.key == "home_name").first()
    home_name = setting.value if setting else "HomeNova Sanctuary"

    # Device counts
    total_devices = db.query(Device).count()
    online_devices = db.query(Device).filter(Device.is_online == True).count()
    lights_on = db.query(Device).filter(
        Device.type == "light",
        Device.is_online == True,
        Device.is_on == True
    ).count()

    # Automations
    active_automations = db.query(Automation).filter(Automation.is_enabled == True).count()

    # Energy summary
    energy_summary = energy_service.get_energy_summary(db)

    # Security status
    sec_status = security_service.get_security_status_data(db)

    # Rooms
    rooms = db.query(Room).order_by(Room.id.asc()).limit(6).all()
    recent_rooms = [build_room_out(r, db) for r in rooms]

    # Featured devices (e.g. online devices or first 6)
    featured = db.query(Device).order_by(Device.is_on.desc(), Device.id.asc()).limit(8).all()
    featured_devices = [enrich_device_out(d, db) for d in featured]

    # Unread notifications
    unread_notifs = db.query(Notification).filter(Notification.is_read == False).count()

    return DashboardSummaryOut(
        home_name=home_name,
        current_time=datetime.now(timezone.utc),
        total_devices=total_devices,
        online_devices=online_devices,
        lights_on=lights_on,
        active_automations=active_automations,
        energy=energy_summary,
        security=sec_status,
        recent_rooms=recent_rooms,
        featured_devices=featured_devices,
        unread_notifications_count=unread_notifs
    )
