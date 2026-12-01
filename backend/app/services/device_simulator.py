import asyncio
import random
import logging
from datetime import datetime, timezone
from typing import Optional

from app.core.database import SessionLocal
from app.models.device import Device
from app.models.setting import AppSetting
from app.services.energy_service import record_energy_tick
from app.services.automation_engine import check_scheduled_automations, trigger_automations_by_event

logger = logging.getLogger(__name__)

class DeviceSimulator:
    """Class `DeviceSimulator` implementation."""
    def __init__(self):
        self.is_running: bool = False
        self._task: Optional[asyncio.Task] = None
        self.interval_seconds: int = 5
        self.tick_count: int = 0

    def start(self, interval: int = 5):
        if self.is_running:
            return
        self.is_running = True
        self.interval_seconds = interval
        self._task = asyncio.create_task(self._simulation_loop())
        logger.info(f"Device Simulator started with {interval}s tick rate.")

    def stop(self):
        self.is_running = False
        if self._task and not self._task.done():
            self._task.cancel()
        logger.info("Device Simulator stopped.")

    async def _simulation_loop(self):
        while self.is_running:
            try:
                db = SessionLocal()
                try:
                    # Check if simulation is enabled in settings
                    setting = db.query(AppSetting).filter(AppSetting.key == "simulation_enabled").first()
                    enabled = setting.value.lower() == "true" if setting else True

                    interval_setting = db.query(AppSetting).filter(AppSetting.key == "simulation_interval").first()
                    if interval_setting:
                        try:
                            self.interval_seconds = max(2, int(interval_setting.value))
                        except ValueError:
                            pass

                    if enabled:
                        self.tick_count += 1
                        self._simulate_tick(db)

                finally:
                    db.close()

            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Simulator error in loop: {e}", exc_info=True)

            await asyncio.sleep(self.interval_seconds)

    def _simulate_tick(self, db):
        now = datetime.now(timezone.utc)

        # 1. Record energy consumption tick for devices currently drawing power
        record_energy_tick(db, elapsed_seconds=float(self.interval_seconds))

        # 2. Check scheduled automations every minute or periodic intervals
        if self.tick_count % 6 == 0:  # every ~30s
            check_scheduled_automations(db)

        # 3. Ambient temperature & humidity bounded drift for temp/humidity sensors
        temp_sensors = db.query(Device).filter(
            Device.type.in_(["temp_sensor", "thermostat"]),
            Device.is_online == True
        ).all()

        for sensor in temp_sensors:
            # Subtle random walk (-0.2 to +0.2 deg C), bounded between 18.0 and 26.5
            delta = round(random.uniform(-0.15, 0.15), 1)
            new_temp = round(max(18.0, min(26.5, sensor.current_temperature + delta)), 1)
            if new_temp != sensor.current_temperature:
                sensor.current_temperature = new_temp
                sensor.last_seen = now
                # Evaluate automations if temp changed
                trigger_automations_by_event(db, "temperature_threshold", {
                    "device_id": sensor.id,
                    "current_temperature": new_temp
                })

        hum_sensors = db.query(Device).filter(
            Device.type == "humidity_sensor",
            Device.is_online == True
        ).all()

        for sensor in hum_sensors:
            delta = round(random.uniform(-0.5, 0.5), 1)
            sensor.current_humidity = round(max(35.0, min(65.0, sensor.current_humidity + delta)), 1)
            sensor.last_seen = now

        # 4. Occasional motion sensor auto-reset (clears motion after 15 seconds)
        active_motion_sensors = db.query(Device).filter(
            Device.type == "motion_sensor",
            Device.motion_detected == True
        ).all()

        for sensor in active_motion_sensors:
            # Auto reset motion after brief window
            sensor.motion_detected = False
            sensor.last_seen = now

        db.commit()

simulator = DeviceSimulator()
