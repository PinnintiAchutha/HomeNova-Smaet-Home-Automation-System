from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.setting import AppSetting
from app.schemas.setting import SettingsBundle, SettingsUpdate
from app.services.activity_service import log_activity

router = APIRouter(prefix="/settings", tags=["Settings"])

DEFAULT_SETTINGS = {
    "home_name": "HomeNova Sanctuary",
    "timezone": "UTC",
    "energy_tariff": "0.15",
    "simulation_interval": "5",
    "simulation_enabled": "true",
    "security_mode": "disarmed",
    "notifications_enabled": "true",
    "temp_unit": "C"
}

def get_bundle(db: Session) -> SettingsBundle:
    """Function `get_bundle` implementation."""
    records = db.query(AppSetting).all()
    setting_map = {r.key: r.value for r in records}

    return SettingsBundle(
        home_name=setting_map.get("home_name", DEFAULT_SETTINGS["home_name"]),
        timezone=setting_map.get("timezone", DEFAULT_SETTINGS["timezone"]),
        energy_tariff=float(setting_map.get("energy_tariff", DEFAULT_SETTINGS["energy_tariff"])),
        simulation_interval=int(setting_map.get("simulation_interval", DEFAULT_SETTINGS["simulation_interval"])),
        simulation_enabled=setting_map.get("simulation_enabled", "true").lower() == "true",
        security_mode=setting_map.get("security_mode", DEFAULT_SETTINGS["security_mode"]),
        notifications_enabled=setting_map.get("notifications_enabled", "true").lower() == "true",
        temp_unit=setting_map.get("temp_unit", DEFAULT_SETTINGS["temp_unit"])
    )

def set_val(db: Session, key: str, val: str, desc: str = ""):
    """Function `set_val` implementation."""
    record = db.query(AppSetting).filter(AppSetting.key == key).first()
    if not record:
        record = AppSetting(key=key, value=str(val), description=desc)
        db.add(record)
    else:
        record.value = str(val)
    db.commit()

@router.get("", response_model=SettingsBundle)
def get_settings(db: Session = Depends(get_db)):
    """Function `get_settings` implementation."""
    return get_bundle(db)

@router.patch("", response_model=SettingsBundle)
def update_settings(update_in: SettingsUpdate, db: Session = Depends(get_db)):
    """Function `update_settings` implementation."""
    if update_in.home_name is not None:
        set_val(db, "home_name", update_in.home_name, "User-configured home name")
    if update_in.timezone is not None:
        set_val(db, "timezone", update_in.timezone, "Configured time zone")
    if update_in.energy_tariff is not None:
        set_val(db, "energy_tariff", str(update_in.energy_tariff), "Electricity tariff per kWh")
    if update_in.simulation_interval is not None:
        set_val(db, "simulation_interval", str(update_in.simulation_interval), "Device simulation interval in seconds")
    if update_in.simulation_enabled is not None:
        set_val(db, "simulation_enabled", str(update_in.simulation_enabled).lower(), "Simulation enabled flag")
    if update_in.security_mode is not None:
        set_val(db, "security_mode", update_in.security_mode, "Current security mode")
    if update_in.notifications_enabled is not None:
        set_val(db, "notifications_enabled", str(update_in.notifications_enabled).lower(), "Notification delivery flag")
    if update_in.temp_unit is not None:
        set_val(db, "temp_unit", update_in.temp_unit, "Temperature display unit (C or F)")

    log_activity(db, "system", "Updated system settings", status="info")
    return get_bundle(db)

@router.post("/reset-defaults", response_model=SettingsBundle)
def reset_settings_defaults(db: Session = Depends(get_db)):
    """Function `reset_settings_defaults` implementation."""
    for k, v in DEFAULT_SETTINGS.items():
        set_val(db, k, v)
    log_activity(db, "system", "Reset settings to factory defaults", status="warning")
    return get_bundle(db)
