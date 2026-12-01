from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.models.energy import EnergyReading
from app.models.device import Device
from app.models.room import Room
from app.models.setting import AppSetting
from app.schemas.energy import (
    EnergySummaryOut,
    EnergyHistoryItem,
    EnergyByRoomItem,
    EnergyByDeviceItem,
    EnergyAnalyticsOut
)

def get_tariff_rate(db: Session) -> float:
    """Function `get_tariff_rate` implementation."""
    setting = db.query(AppSetting).filter(AppSetting.key == "energy_tariff").first()
    if setting:
        try:
            return float(setting.value)
        except ValueError:
            return 0.15
    return 0.15

def record_energy_tick(db: Session, elapsed_seconds: float = 5.0):
    """Calculates and writes energy consumption for active devices for an elapsed period."""
    active_devices = db.query(Device).filter(Device.is_online == True, Device.current_power > 0).all()
    if not active_devices:
        return

    now = datetime.now(timezone.utc)
    for dev in active_devices:
        # kWh = (Power in Watts * (seconds / 3600)) / 1000
        kwh = (dev.current_power * (elapsed_seconds / 3600.0)) / 1000.0
        reading = EnergyReading(
            device_id=dev.id,
            room_id=dev.room_id,
            timestamp=now,
            power_watts=dev.current_power,
            energy_kwh=kwh
        )
        db.add(reading)
    db.commit()

def get_energy_summary(db: Session) -> EnergySummaryOut:
    """Function `get_energy_summary` implementation."""
    tariff = get_tariff_rate(db)
    now = datetime.now(timezone.utc)
    start_today = datetime(now.year, now.month, now.day, tzinfo=timezone.utc)
    start_yesterday = start_today - timedelta(days=1)

    today_kwh_query = db.query(func.coalesce(func.sum(EnergyReading.energy_kwh), 0.0)).filter(
        EnergyReading.timestamp >= start_today
    ).scalar()
    today_kwh = float(today_kwh_query or 0.0)

    yesterday_kwh_query = db.query(func.coalesce(func.sum(EnergyReading.energy_kwh), 0.0)).filter(
        EnergyReading.timestamp >= start_yesterday,
        EnergyReading.timestamp < start_today
    ).scalar()
    yesterday_kwh = float(yesterday_kwh_query or 0.0)

    pct_change = 0.0
    if yesterday_kwh > 0:
        pct_change = round(((today_kwh - yesterday_kwh) / yesterday_kwh) * 100.0, 1)

    # Current instantaneous power draw
    current_power = db.query(func.coalesce(func.sum(Device.current_power), 0.0)).filter(
        Device.is_online == True,
        Device.is_on == True
    ).scalar() or 0.0

    active_count = db.query(Device).filter(
        Device.is_online == True,
        Device.is_on == True,
        Device.current_power > 0
    ).count()

    return EnergySummaryOut(
        today_kwh=round(today_kwh, 3),
        today_cost=round(today_kwh * tariff, 2),
        tariff_rate=tariff,
        yesterday_kwh=round(yesterday_kwh, 3),
        percent_change_yesterday=pct_change,
        current_power_draw_watts=round(float(current_power), 1),
        active_power_devices=active_count
    )

def get_energy_analytics(db: Session) -> EnergyAnalyticsOut:
    """Function `get_energy_analytics` implementation."""
    tariff = get_tariff_rate(db)
    summary = get_energy_summary(db)
    now = datetime.now(timezone.utc)

    # Hourly today (last 12 hours)
    hourly_items: List[EnergyHistoryItem] = []
    for h in range(11, -1, -1):
        slot_start = (now - timedelta(hours=h)).replace(minute=0, second=0, microsecond=0)
        slot_end = slot_start + timedelta(hours=1)
        kwh = db.query(func.coalesce(func.sum(EnergyReading.energy_kwh), 0.0)).filter(
            EnergyReading.timestamp >= slot_start,
            EnergyReading.timestamp < slot_end
        ).scalar() or 0.0

        label = slot_start.strftime("%H:00")
        hourly_items.append(EnergyHistoryItem(
            label=label,
            timestamp=slot_start,
            kwh=round(float(kwh), 3),
            cost=round(float(kwh) * tariff, 3)
        ))

    # Daily for last 7 days
    daily_items: List[EnergyHistoryItem] = []
    for d in range(6, -1, -1):
        day_date = (now - timedelta(days=d)).date()
        day_start = datetime(day_date.year, day_date.month, day_date.day, tzinfo=timezone.utc)
        day_end = day_start + timedelta(days=1)
        kwh = db.query(func.coalesce(func.sum(EnergyReading.energy_kwh), 0.0)).filter(
            EnergyReading.timestamp >= day_start,
            EnergyReading.timestamp < day_end
        ).scalar() or 0.0

        label = day_date.strftime("%a %d")
        daily_items.append(EnergyHistoryItem(
            label=label,
            timestamp=day_start,
            kwh=round(float(kwh), 3),
            cost=round(float(kwh) * tariff, 2)
        ))

    # By Room
    rooms = db.query(Room).all()
    room_map = {r.id: r.name for r in rooms}
    total_kwh = summary.today_kwh if summary.today_kwh > 0 else 1.0

    room_kwh_query = db.query(
        EnergyReading.room_id,
        func.sum(EnergyReading.energy_kwh).label("total_kwh")
    ).filter(
        EnergyReading.timestamp >= (now - timedelta(days=7))
    ).group_by(EnergyReading.room_id).all()

    by_room: List[EnergyByRoomItem] = []
    total_period_kwh = sum(float(r.total_kwh or 0.0) for r in room_kwh_query) or 1.0

    for r_id, r_kwh in room_kwh_query:
        r_name = room_map.get(r_id, "Unassigned")
        val = float(r_kwh or 0.0)
        by_room.append(EnergyByRoomItem(
            room_id=r_id,
            room_name=r_name,
            kwh=round(val, 3),
            percentage=round((val / total_period_kwh) * 100.0, 1),
            cost=round(val * tariff, 2)
        ))

    # If no data yet, create entries for existing rooms
    if not by_room and rooms:
        for r in rooms:
            by_room.append(EnergyByRoomItem(
                room_id=r.id,
                room_name=r.name,
                kwh=0.0,
                percentage=0.0,
                cost=0.0
            ))

    # By Device
    dev_kwh_query = db.query(
        EnergyReading.device_id,
        func.sum(EnergyReading.energy_kwh).label("total_kwh")
    ).filter(
        EnergyReading.timestamp >= (now - timedelta(days=7))
    ).group_by(EnergyReading.device_id).order_by(func.sum(EnergyReading.energy_kwh).desc()).limit(10).all()

    devices = db.query(Device).all()
    device_map = {d.id: d for d in devices}

    by_device: List[EnergyByDeviceItem] = []
    for d_id, d_kwh in dev_kwh_query:
        dev = device_map.get(d_id)
        if dev:
            val = float(d_kwh or 0.0)
            room_name = room_map.get(dev.room_id, "General") if dev.room_id else "General"
            by_device.append(EnergyByDeviceItem(
                device_id=dev.id,
                device_name=dev.name,
                device_type=dev.type,
                room_name=room_name,
                kwh=round(val, 3),
                percentage=round((val / total_period_kwh) * 100.0, 1),
                cost=round(val * tariff, 2)
            ))

    return EnergyAnalyticsOut(
        summary=summary,
        hourly=hourly_items,
        daily=daily_items,
        by_room=by_room,
        by_device=by_device
    )
