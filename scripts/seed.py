import sys
import os
import json
from datetime import datetime, timezone, timedelta
import random

# Add backend directory to sys.path
backend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from app.core.database import SessionLocal, Base, engine
from app.models.room import Room
from app.models.device import Device
from app.models.automation import Automation, AutomationExecution
from app.models.energy import EnergyReading
from app.models.security import SecurityEvent
from app.models.activity import ActivityLog
from app.models.notification import Notification
from app.models.setting import AppSetting
from app.api.v1.settings import DEFAULT_SETTINGS

def seed_database():
    """Initializes tables and seeds default records idempotently without duplicates."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Settings
        for k, v in DEFAULT_SETTINGS.items():
            existing_setting = db.query(AppSetting).filter(AppSetting.key == k).first()
            if not existing_setting:
                db.add(AppSetting(key=k, value=v, description=f"Default setting for {k}"))
        db.commit()

        # 2. Seed Default Rooms
        default_rooms_data = [
            {"name": "Living Room", "floor": "Ground Floor", "icon": "Sofa"},
            {"name": "Master Bedroom", "floor": "First Floor", "icon": "Bed"},
            {"name": "Kitchen", "floor": "Ground Floor", "icon": "Utensils"},
            {"name": "Bathroom", "floor": "Ground Floor", "icon": "Bath"},
            {"name": "Outdoor Patio", "floor": "Ground Floor", "icon": "Trees"}
        ]

        room_map = {}
        for r_data in default_rooms_data:
            room = db.query(Room).filter(Room.name == r_data["name"]).first()
            if not room:
                room = Room(name=r_data["name"], floor=r_data["floor"], icon=r_data["icon"])
                db.add(room)
                db.commit()
                db.refresh(room)
            room_map[room.name] = room

        # 3. Seed Default Devices across all 8 required device types
        default_devices_data = [
            # Living Room
            {
                "name": "Main Chandelier",
                "type": "light",
                "category": "actuator",
                "room": "Living Room",
                "is_on": True,
                "brightness": 85,
                "power_rating": 45.0,
                "current_power": 38.25
            },
            {
                "name": "Ceiling Fan",
                "type": "fan",
                "category": "actuator",
                "room": "Living Room",
                "is_on": True,
                "power_rating": 65.0,
                "current_power": 65.0
            },
            {
                "name": "Media Center Plug",
                "type": "plug",
                "category": "actuator",
                "room": "Living Room",
                "is_on": True,
                "power_rating": 120.0,
                "current_power": 120.0
            },
            {
                "name": "Living Room Thermostat",
                "type": "thermostat",
                "category": "actuator",
                "room": "Living Room",
                "is_on": True,
                "target_temperature": 22.5,
                "current_temperature": 23.0,
                "power_rating": 1500.0,
                "current_power": 1500.0
            },
            {
                "name": "Living Room Motion",
                "type": "motion_sensor",
                "category": "sensor",
                "room": "Living Room",
                "motion_detected": False,
                "power_rating": 1.5,
                "current_power": 0.0
            },

            # Master Bedroom
            {
                "name": "Bedside Lamps",
                "type": "light",
                "category": "actuator",
                "room": "Master Bedroom",
                "is_on": False,
                "brightness": 60,
                "power_rating": 25.0,
                "current_power": 0.0
            },
            {
                "name": "Bedroom Climate Sensor",
                "type": "temp_sensor",
                "category": "sensor",
                "room": "Master Bedroom",
                "current_temperature": 21.8,
                "power_rating": 1.0,
                "current_power": 0.0
            },
            {
                "name": "Bedroom Humidity Sensor",
                "type": "humidity_sensor",
                "category": "sensor",
                "room": "Master Bedroom",
                "current_humidity": 48.0,
                "power_rating": 1.0,
                "current_power": 0.0
            },
            {
                "name": "Bedroom Balcony Door",
                "type": "door_sensor",
                "category": "sensor",
                "room": "Master Bedroom",
                "is_open": False,
                "power_rating": 0.5,
                "current_power": 0.0
            },

            # Kitchen
            {
                "name": "Kitchen Pendant Lights",
                "type": "light",
                "category": "actuator",
                "room": "Kitchen",
                "is_on": True,
                "brightness": 100,
                "power_rating": 35.0,
                "current_power": 35.0
            },
            {
                "name": "Espresso Machine Plug",
                "type": "plug",
                "category": "actuator",
                "room": "Kitchen",
                "is_on": False,
                "power_rating": 1200.0,
                "current_power": 0.0
            },
            {
                "name": "Kitchen Motion Sensor",
                "type": "motion_sensor",
                "category": "sensor",
                "room": "Kitchen",
                "motion_detected": False,
                "power_rating": 1.5,
                "current_power": 0.0
            },

            # Bathroom
            {
                "name": "Bathroom Vanity Mirror",
                "type": "light",
                "category": "actuator",
                "room": "Bathroom",
                "is_on": False,
                "brightness": 80,
                "power_rating": 30.0,
                "current_power": 0.0
            },
            {
                "name": "Bathroom Humidity Sensor",
                "type": "humidity_sensor",
                "category": "sensor",
                "room": "Bathroom",
                "current_humidity": 55.0,
                "power_rating": 1.0,
                "current_power": 0.0
            },

            # Outdoor
            {
                "name": "Porch Security Light",
                "type": "light",
                "category": "actuator",
                "room": "Outdoor Patio",
                "is_on": False,
                "brightness": 100,
                "power_rating": 50.0,
                "current_power": 0.0
            },
            {
                "name": "Front Entry Door",
                "type": "door_sensor",
                "category": "sensor",
                "room": "Outdoor Patio",
                "is_open": False,
                "power_rating": 0.5,
                "current_power": 0.0
            }
        ]

        dev_map = {}
        now = datetime.now(timezone.utc)
        for d in default_devices_data:
            existing_dev = db.query(Device).filter(Device.name == d["name"]).first()
            room_obj = room_map.get(d["room"])
            if not existing_dev:
                dev = Device(
                    name=d["name"],
                    type=d["type"],
                    category=d["category"],
                    room_id=room_obj.id if room_obj else None,
                    is_online=True,
                    is_on=d.get("is_on", False),
                    brightness=d.get("brightness", 100),
                    target_temperature=d.get("target_temperature", 22.0),
                    current_temperature=d.get("current_temperature", 22.0),
                    current_humidity=d.get("current_humidity", 45.0),
                    motion_detected=d.get("motion_detected", False),
                    is_open=d.get("is_open", False),
                    power_rating=d["power_rating"],
                    current_power=d.get("current_power", 0.0),
                    last_seen=now
                )
                db.add(dev)
                db.commit()
                db.refresh(dev)
                dev_map[dev.name] = dev
            else:
                dev_map[existing_dev.name] = existing_dev

        # 4. Seed 5 Recommended Demo Automations
        front_door = dev_map.get("Front Entry Door")
        porch_light = dev_map.get("Porch Security Light")
        kitchen_motion = dev_map.get("Kitchen Motion Sensor")
        kitchen_light = dev_map.get("Kitchen Pendant Lights")
        chandelier = dev_map.get("Main Chandelier")
        espresso = dev_map.get("Espresso Machine Plug")
        thermostat = dev_map.get("Living Room Thermostat")

        demo_automations = [
            {
                "name": "Night Porch Security Light",
                "description": "When the front door opens, illuminate the porch light automatically",
                "trigger_type": "door_opened",
                "trigger_config": {"device_id": front_door.id if front_door else 1, "is_open": True},
                "condition_config": {},
                "action_type": "turn_on",
                "action_config": {"device_id": porch_light.id if porch_light else 1}
            },
            {
                "name": "Kitchen Motion Light",
                "description": "Turn on kitchen lights when someone enters the kitchen",
                "trigger_type": "motion_detected",
                "trigger_config": {"device_id": kitchen_motion.id if kitchen_motion else 1},
                "condition_config": {},
                "action_type": "turn_on",
                "action_config": {"device_id": kitchen_light.id if kitchen_light else 1}
            },
            {
                "name": "Eco Sleep Mode",
                "description": "Turn off main chandelier and appliances every night at 23:30",
                "trigger_type": "schedule",
                "trigger_config": {"time": "23:30"},
                "condition_config": {},
                "action_type": "turn_off",
                "action_config": {"device_ids": [chandelier.id if chandelier else 1, espresso.id if espresso else 1]}
            },
            {
                "name": "Comfort Climate Governor",
                "description": "When temperature exceeds 25°C, regulate thermostat to 21°C",
                "trigger_type": "temperature_threshold",
                "trigger_config": {"device_id": thermostat.id if thermostat else 1, "operator": ">", "value": 25.0},
                "condition_config": {},
                "action_type": "set_temperature",
                "action_config": {"device_id": thermostat.id if thermostat else 1, "temperature": 21.0}
            },
            {
                "name": "Welcome Home Mode",
                "description": "Manual scene that switches on living room lights and comforts",
                "trigger_type": "manual",
                "trigger_config": {},
                "condition_config": {},
                "action_type": "turn_on",
                "action_config": {"device_ids": [chandelier.id if chandelier else 1, kitchen_light.id if kitchen_light else 1]}
            }
        ]

        for auto_data in demo_automations:
            existing_auto = db.query(Automation).filter(Automation.name == auto_data["name"]).first()
            if not existing_auto:
                auto = Automation(
                    name=auto_data["name"],
                    description=auto_data["description"],
                    is_enabled=True,
                    trigger_type=auto_data["trigger_type"],
                    trigger_config=json.dumps(auto_data["trigger_config"]),
                    condition_config=json.dumps(auto_data["condition_config"]),
                    action_type=auto_data["action_type"],
                    action_config=json.dumps(auto_data["action_config"])
                )
                db.add(auto)
                db.commit()
                db.refresh(auto)

                # Seed an initial execution log
                exec_log = AutomationExecution(
                    automation_id=auto.id,
                    triggered_at=now - timedelta(hours=2),
                    status="success",
                    details=f"Demo execution verified: rule '{auto.name}' ready.",
                    execution_duration_ms=12.4
                )
                db.add(exec_log)
                db.commit()

        # 5. Seed Plausible Historical Energy Readings (Last 7 days)
        if db.query(EnergyReading).count() == 0:
            print("Generating initial energy history...")
            for day_offset in range(7, -1, -1):
                day_time = now - timedelta(days=day_offset)
                for hour in range(0, 24, 2):
                    point_time = day_time.replace(hour=hour, minute=0, second=0, microsecond=0)
                    for dev_name, dev in dev_map.items():
                        if dev.category == "actuator":
                            # Hourly consumption simulation
                            base_watts = dev.power_rating * random.uniform(0.3, 0.9) if dev.is_on else dev.power_rating * 0.05
                            kwh = round((base_watts * 2.0) / 1000.0, 4)
                            reading = EnergyReading(
                                device_id=dev.id,
                                room_id=dev.room_id,
                                timestamp=point_time,
                                power_watts=round(base_watts, 2),
                                energy_kwh=kwh
                            )
                            db.add(reading)
            db.commit()

        # 6. Seed Security Events
        if db.query(SecurityEvent).count() == 0:
            db.add(SecurityEvent(
                event_type="disarmed",
                severity="info",
                message="Security system initialized in Disarmed mode.",
                security_mode_at_time="disarmed",
                timestamp=now - timedelta(hours=5)
            ))
            db.add(SecurityEvent(
                event_type="door_opened",
                device_id=front_door.id if front_door else 1,
                severity="info",
                message="Front Entry Door opened normally.",
                security_mode_at_time="disarmed",
                timestamp=now - timedelta(hours=1, minutes=20)
            ))
            db.commit()

        # 7. Seed Initial Notifications
        if db.query(Notification).count() == 0:
            db.add(Notification(
                title="Welcome to HomeNova",
                message="Your smart home environment has been initialized with simulated devices and automations.",
                type="success",
                is_read=False,
                timestamp=now - timedelta(minutes=30)
            ))
            db.add(Notification(
                title="Energy Efficiency Tip",
                message="Running your thermostat between 20°C and 22°C optimizes seasonal heating costs.",
                type="info",
                is_read=False,
                timestamp=now - timedelta(minutes=15)
            ))
            db.commit()

        # 8. Seed Initial Activity Logs
        if db.query(ActivityLog).count() == 0:
            db.add(ActivityLog(
                event_type="system",
                description="HomeNova Smart Home Controller initialized successfully",
                status="success",
                timestamp=now - timedelta(minutes=45)
            ))
            db.commit()

        print("HomeNova database initialized and seeded successfully!")

    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
