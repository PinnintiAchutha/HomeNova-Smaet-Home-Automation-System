from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models.security import SecurityEvent
from app.models.device import Device
from app.models.setting import AppSetting
from app.services.activity_service import log_activity
from app.services.notification_service import create_notification

def get_current_security_mode(db: Session) -> str:
    """Function `get_current_security_mode` implementation."""
    setting = db.query(AppSetting).filter(AppSetting.key == "security_mode").first()
    return setting.value if setting else "disarmed"

def set_security_mode(db: Session, mode: str) -> str:
    """Function `set_security_mode` implementation."""
    valid_modes = ["disarmed", "armed_stay", "armed_away"]
    if mode not in valid_modes:
        raise ValueError(f"Invalid mode: {mode}. Must be one of {valid_modes}")

    setting = db.query(AppSetting).filter(AppSetting.key == "security_mode").first()
    if not setting:
        setting = AppSetting(key="security_mode", value=mode, description="Current home security system mode")
        db.add(setting)
    else:
        setting.value = mode
    
    db.commit()

    # Log security event
    event = SecurityEvent(
        event_type=f"mode_changed_to_{mode}",
        severity="info",
        message=f"Security mode changed to {mode.replace('_', ' ').upper()}",
        security_mode_at_time=mode,
        timestamp=datetime.now(timezone.utc)
    )
    db.add(event)
    db.commit()

    log_activity(
        db=db,
        event_type="security_change",
        description=f"System armed/disarmed: mode set to {mode.replace('_', ' ').title()}",
        status="info"
    )

    create_notification(
        db=db,
        title="Security Mode Updated",
        message=f"HomeNova security system is now {mode.replace('_', ' ').upper()}.",
        type="info",
        related_entity_type="security"
    )

    return mode

def evaluate_security_event_for_device(db: Session, device: Device, event_type: str, details: str = ""):
    """When a sensor changes state, verify against security mode and trigger alerts if armed."""
    current_mode = get_current_security_mode(db)
    now = datetime.now(timezone.utc)

    if current_mode in ["armed_away", "armed_stay"]:
        # If door opened or motion detected while armed
        severity = "warning"
        is_breach = False

        if event_type == "door_opened":
            severity = "critical"
            is_breach = True
            msg = f"SECURITY BREACH: {device.name} opened while system is {current_mode.upper()}!"
        elif event_type == "motion_detected" and current_mode == "armed_away":
            severity = "critical"
            is_breach = True
            msg = f"SECURITY ALERT: Motion detected by {device.name} while Armed Away!"
        elif event_type == "motion_detected" and current_mode == "armed_stay":
            severity = "warning"
            msg = f"Perimeter notice: Motion detected by {device.name} while Armed Stay."
        else:
            msg = f"{device.name}: {details or event_type}"

        sec_event = SecurityEvent(
            event_type=event_type,
            device_id=device.id,
            severity=severity,
            message=msg,
            security_mode_at_time=current_mode,
            timestamp=now
        )
        db.add(sec_event)
        db.commit()

        if is_breach:
            create_notification(
                db=db,
                title="Security Alert Triggered!",
                message=msg,
                type="error",
                related_entity_type="security",
                related_entity_id=device.id
            )
            log_activity(
                db=db,
                event_type="security_alert",
                description=msg,
                device_id=device.id,
                status="warning"
            )

def get_security_status_data(db: Session) -> Dict[str, Any]:
    """Function `get_security_status_data` implementation."""
    mode = get_current_security_mode(db)
    
    door_sensors = db.query(Device).filter(Device.type == "door_sensor").all()
    open_doors = [d for d in door_sensors if d.is_open and d.is_online]

    motion_sensors = db.query(Device).filter(Device.type == "motion_sensor").all()
    active_motions = [m for m in motion_sensors if m.motion_detected and m.is_online]

    since_24h = datetime.now(timezone.utc) - timedelta(hours=24)
    recent_alerts = db.query(SecurityEvent).filter(
        SecurityEvent.timestamp >= since_24h,
        SecurityEvent.severity.in_(["warning", "critical"])
    ).count()

    last_event = db.query(SecurityEvent).order_by(SecurityEvent.timestamp.desc()).first()

    return {
        "mode": mode,
        "door_sensors_open": len(open_doors),
        "total_door_sensors": len(door_sensors),
        "motion_sensors_active": len(active_motions),
        "total_motion_sensors": len(motion_sensors),
        "recent_alerts_count": recent_alerts,
        "is_alarm_triggered": len(open_doors) > 0 and mode != "disarmed",
        "last_event_time": last_event.timestamp if last_event else None
    }
