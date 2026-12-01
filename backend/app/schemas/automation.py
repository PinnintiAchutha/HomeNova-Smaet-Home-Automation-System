from datetime import datetime
from typing import Optional, Any, Dict
from pydantic import BaseModel, Field

class AutomationBase(BaseModel):
    """Class `AutomationBase` implementation."""
    name: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = Field(None, max_length=255)
    is_enabled: bool = True
    trigger_type: str = Field(..., description="schedule, motion_detected, temperature_threshold, door_opened, device_state, manual")
    trigger_config: Dict[str, Any] = Field(default_factory=dict)
    condition_config: Optional[Dict[str, Any]] = Field(default_factory=dict)
    action_type: str = Field(..., description="turn_on, turn_off, set_brightness, set_temperature, security_alert, notify")
    action_config: Dict[str, Any] = Field(default_factory=dict)

class AutomationCreate(AutomationBase):
    """Class `AutomationCreate` implementation."""
    pass

class AutomationUpdate(BaseModel):
    """Class `AutomationUpdate` implementation."""
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = None
    is_enabled: Optional[bool] = None
    trigger_type: Optional[str] = None
    trigger_config: Optional[Dict[str, Any]] = None
    condition_config: Optional[Dict[str, Any]] = None
    action_type: Optional[str] = None
    action_config: Optional[Dict[str, Any]] = None

class AutomationExecutionOut(BaseModel):
    """Class `AutomationExecutionOut` implementation."""
    id: int
    automation_id: int
    triggered_at: datetime
    status: str
    details: Optional[str] = None
    execution_duration_ms: float

    model_config = {"from_attributes": True}

class AutomationOut(BaseModel):
    """Class `AutomationOut` implementation."""
    id: int
    name: str
    description: Optional[str] = None
    is_enabled: bool
    trigger_type: str
    trigger_config: Dict[str, Any]
    condition_config: Dict[str, Any]
    action_type: str
    action_config: Dict[str, Any]
    last_triggered_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
