import json
import time
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, Optional, List
from sqlalchemy.orm import Session

from app.models.automation import Automation, AutomationExecution
from app.models.device import Device
from app.models.setting import AppSetting
from app.models.security import SecurityEvent
from app.services.activity_service import log_activity
from app.services.notification_service import create_notification
from app.services.security_service import get_current_security_mode

# Recursion depth / loop guard tracking
_active_executions = set()

def parse_config(raw_config) -> Dict[str, Any]:
    """Function `parse_config` implementation."""
    if isinstance(raw_config, dict):
        return raw_config
    if isinstance(raw_config, str):
        try:
            return json.loads(raw_config)
        except Exception:
            return {}
    return {}

def check_time_range(start_str: str, end_str: str, check_dt: datetime) -> bool:
    """Checks if current time falls within start_str (HH:MM) and end_str (HH:MM)."""
    try:
        sh, sm = map(int, start_str.split(":"))
        eh, em = map(int, end_str.split(":"))
        cur_min = check_dt.hour * 60 + check_dt.minute
        start_min = sh * 60 + sm
        end_min = eh * 60 + em

        if start_min <= end_min:
            return start_min <= cur_min <= end_min
        else:
            # Crosses midnight (e.g. 22:00 to 06:00)
            return cur_min >= start_min or cur_min <= end_min
    except Exception:
        return True

def evaluate_conditions(db: Session, condition_config: Dict[str, Any]) -> bool:
    """Evaluates optional conditions."""
    if not condition_config:
        return True

    now = datetime.now(timezone.utc)

    # Condition: security_mode
    if "security_mode" in condition_config:
        req_mode = condition_config["security_mode"]
        current_mode = get_current_security_mode(db)
        if current_mode != req_mode:
            return False

    # Condition: time_range {"start": "22:00", "end": "06:00"}
    if "time_range" in condition_config:
        tr = condition_config["time_range"]
        if isinstance(tr, dict) and "start" in tr and "end" in tr:
            if not check_time_range(tr["start"], tr["end"], now):
                return False

    # Condition: device_state {"device_id": 1, "is_on": true}
    if "device_state" in condition_config:
        ds = condition_config["device_state"]
        d_id = ds.get("device_id")
        req_on = ds.get("is_on")
        if d_id is not None and req_on is not None:
            dev = db.query(Device).filter(Device.id == d_id).first()
            if not dev or dev.is_on != req_on:
                return False

    return True

def execute_action(db: Session, action_type: str, action_config: Dict[str, Any]) -> str:
    """Executes the action on target device or notification subsystem."""
    now = datetime.now(timezone.utc)

    if action_type == "turn_on":
        dev_ids = action_config.get("device_ids")
        if not dev_ids and "device_id" in action_config:
            dev_ids = [action_config["device_id"]]

        names = []
        for d_id in (dev_ids or []):
            dev = db.query(Device).filter(Device.id == d_id).first()
            if dev and dev.is_online and dev.category == "actuator":
                dev.is_on = True
                if dev.type == "light" and dev.brightness == 0:
                    dev.brightness = 100
                if dev.type == "light":
                    dev.current_power = round(dev.power_rating * (dev.brightness / 100.0), 2)
                else:
                    dev.current_power = round(dev.power_rating, 2)
                dev.updated_at = now
                names.append(dev.name)
        db.commit()
        return f"Turned ON: {', '.join(names)}" if names else "No eligible devices to turn ON"

    elif action_type == "turn_off":
        dev_ids = action_config.get("device_ids")
        if not dev_ids and "device_id" in action_config:
            dev_ids = [action_config["device_id"]]

        names = []
        for d_id in (dev_ids or []):
            dev = db.query(Device).filter(Device.id == d_id).first()
            if dev and dev.is_online and dev.category == "actuator":
                dev.is_on = False
                dev.current_power = 0.0
                dev.updated_at = now
                names.append(dev.name)
        db.commit()
        return f"Turned OFF: {', '.join(names)}" if names else "No eligible devices to turn OFF"

    elif action_type == "set_brightness":
        dev_id = action_config.get("device_id")
        brightness = action_config.get("brightness", 100)
        dev = db.query(Device).filter(Device.id == dev_id).first()
        if dev and dev.is_online and dev.type == "light":
            dev.brightness = max(0, min(100, int(brightness)))
            dev.is_on = dev.brightness > 0
            dev.current_power = round(dev.power_rating * (dev.brightness / 100.0), 2) if dev.is_on else 0.0
            dev.updated_at = now
            db.commit()
            return f"Set {dev.name} brightness to {dev.brightness}%"
        return "Device not found or not a valid light"

    elif action_type == "set_temperature":
        dev_id = action_config.get("device_id")
        temp = action_config.get("temperature", 22.0)
        dev = db.query(Device).filter(Device.id == dev_id).first()
        if dev and dev.is_online and dev.type == "thermostat":
            dev.target_temperature = round(float(temp), 1)
            dev.is_on = True
            dev.current_power = round(dev.power_rating, 2)
            dev.updated_at = now
            db.commit()
            return f"Set {dev.name} target temperature to {dev.target_temperature}°C"
        return "Thermostat not found"

    elif action_type == "security_alert":
        msg = action_config.get("message", "Automation Security Alert Triggered")
        severity = action_config.get("severity", "warning")
        sec_event = SecurityEvent(
            event_type="automation_security_alert",
            severity=severity,
            message=msg,
            security_mode_at_time=get_current_security_mode(db),
            timestamp=now
        )
        db.add(sec_event)
        create_notification(
            db=db,
            title="Automation Alert",
            message=msg,
            type="warning" if severity == "warning" else "error",
            related_entity_type="security"
        )
        db.commit()
        return f"Triggered security alert: {msg}"

    elif action_type == "notify":
        title = action_config.get("title", "HomeNova Automation")
        message = action_config.get("message", "Automation executed")
        notif_type = action_config.get("type", "info")
        create_notification(db=db, title=title, message=message, type=notif_type, related_entity_type="automation")
        return f"Sent notification: {title}"

    else:
        return f"Unknown action type: {action_type}"

def run_automation(db: Session, automation: Automation, is_manual: bool = False) -> AutomationExecution:
    """Executes an automation rule with loop prevention and execution logging."""
    start_time = time.time()
    now = datetime.now(timezone.utc)

    # Infinite loop protection
    if automation.id in _active_executions:
        exec_record = AutomationExecution(
            automation_id=automation.id,
            triggered_at=now,
            status="skipped",
            details="Prevented infinite loop: automation is already executing in this cycle",
            execution_duration_ms=0.0
        )
        db.add(exec_record)
        db.commit()
        return exec_record

    # Check if disabled
    if not automation.is_enabled and not is_manual:
        exec_record = AutomationExecution(
            automation_id=automation.id,
            triggered_at=now,
            status="skipped",
            details="Automation is currently disabled",
            execution_duration_ms=0.0
        )
        db.add(exec_record)
        db.commit()
        return exec_record

    # Condition evaluation
    cond_config = parse_config(automation.condition_config)
    if not is_manual and not evaluate_conditions(db, cond_config):
        exec_record = AutomationExecution(
            automation_id=automation.id,
            triggered_at=now,
            status="skipped",
            details="Conditions not met for automation execution",
            execution_duration_ms=0.0
        )
        db.add(exec_record)
        db.commit()
        return exec_record

    _active_executions.add(automation.id)
    status = "success"
    details = ""

    try:
        act_config = parse_config(automation.action_config)
        details = execute_action(db, automation.action_type, act_config)
        automation.last_triggered_at = now
        db.commit()

        log_activity(
            db=db,
            event_type="automation_run",
            description=f"Rule '{automation.name}' executed: {details}",
            automation_id=automation.id,
            status="success"
        )
    except Exception as e:
        status = "failed"
        details = f"Execution error: {str(e)}"
        log_activity(
            db=db,
            event_type="automation_run",
            description=f"Rule '{automation.name}' failed: {str(e)}",
            automation_id=automation.id,
            status="error"
        )
    finally:
        _active_executions.remove(automation.id)

    duration_ms = round((time.time() - start_time) * 1000.0, 2)
    exec_record = AutomationExecution(
        automation_id=automation.id,
        triggered_at=now,
        status=status,
        details=details,
        execution_duration_ms=duration_ms
    )
    db.add(exec_record)
    db.commit()
    db.refresh(exec_record)
    return exec_record

def trigger_automations_by_event(db: Session, trigger_type: str, event_data: Dict[str, Any]):
    """Evaluates all enabled automations matching a given trigger event."""
    automations = db.query(Automation).filter(
        Automation.is_enabled == True,
        Automation.trigger_type == trigger_type
    ).all()

    for auto in automations:
        trig_config = parse_config(auto.trigger_config)

        # Match trigger type filters
        match = False
        if trigger_type == "motion_detected":
            # trigger_config: {"device_id": ...} or matches any
            req_dev = trig_config.get("device_id")
            if req_dev is None or req_dev == event_data.get("device_id"):
                match = True

        elif trigger_type == "door_opened":
            req_dev = trig_config.get("device_id")
            if req_dev is None or req_dev == event_data.get("device_id"):
                match = True

        elif trigger_type == "temperature_threshold":
            req_dev = trig_config.get("device_id")
            if req_dev is None or req_dev == event_data.get("device_id"):
                op = trig_config.get("operator", ">")
                threshold = trig_config.get("value", 25.0)
                cur_val = event_data.get("current_temperature", 20.0)

                if op == ">" and cur_val > threshold:
                    match = True
                elif op == "<" and cur_val < threshold:
                    match = True
                elif op == ">=" and cur_val >= threshold:
                    match = True
                elif op == "<=" and cur_val <= threshold:
                    match = True

        elif trigger_type == "device_state":
            req_dev = trig_config.get("device_id")
            req_state = trig_config.get("state")
            if (req_dev is None or req_dev == event_data.get("device_id")) and (req_state is None or req_state == event_data.get("state")):
                match = True

        if match:
            # Throttle cooldown: do not trigger more than once every 10 seconds for same rule
            if auto.last_triggered_at:
                delta = (datetime.now(timezone.utc) - auto.last_triggered_at.replace(tzinfo=timezone.utc)).total_seconds()
                if delta < 10:
                    continue
            run_automation(db, auto, is_manual=False)

def check_scheduled_automations(db: Session):
    """Called periodically by background scheduler to trigger time-based automations."""
    now = datetime.now(timezone.utc)
    current_hh_mm = now.strftime("%H:%M")

    automations = db.query(Automation).filter(
        Automation.is_enabled == True,
        Automation.trigger_type == "schedule"
    ).all()

    for auto in automations:
        trig = parse_config(auto.trigger_config)
        sched_time = trig.get("time")  # format: "HH:MM"
        if sched_time == current_hh_mm:
            # Prevent duplicate run within the same minute
            if auto.last_triggered_at:
                same_min = (auto.last_triggered_at.year == now.year and
                            auto.last_triggered_at.month == now.month and
                            auto.last_triggered_at.day == now.day and
                            auto.last_triggered_at.hour == now.hour and
                            auto.last_triggered_at.minute == now.minute)
                if same_min:
                    continue

            run_automation(db, auto, is_manual=False)
