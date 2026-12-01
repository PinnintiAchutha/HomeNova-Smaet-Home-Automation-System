from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

class EnergySummaryOut(BaseModel):
    """Class `EnergySummaryOut` implementation."""
    today_kwh: float
    today_cost: float
    tariff_rate: float
    yesterday_kwh: float
    percent_change_yesterday: float
    current_power_draw_watts: float
    active_power_devices: int

class EnergyHistoryItem(BaseModel):
    """Class `EnergyHistoryItem` implementation."""
    label: str
    timestamp: datetime
    kwh: float
    cost: float

class EnergyByRoomItem(BaseModel):
    """Class `EnergyByRoomItem` implementation."""
    room_id: Optional[int] = None
    room_name: str
    kwh: float
    percentage: float
    cost: float

class EnergyByDeviceItem(BaseModel):
    """Class `EnergyByDeviceItem` implementation."""
    device_id: Optional[int] = None
    device_name: str
    device_type: str
    room_name: Optional[str] = None
    kwh: float
    percentage: float
    cost: float

class EnergyAnalyticsOut(BaseModel):
    """Class `EnergyAnalyticsOut` implementation."""
    summary: EnergySummaryOut
    hourly: List[EnergyHistoryItem]
    daily: List[EnergyHistoryItem]
    by_room: List[EnergyByRoomItem]
    by_device: List[EnergyByDeviceItem]
