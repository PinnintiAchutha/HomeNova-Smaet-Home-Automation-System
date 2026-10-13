from fastapi import APIRouter
from app.api.v1.health import router as health_router
from app.api.v1.dashboard import router as dashboard_router
from app.api.v1.rooms import router as rooms_router
from app.api.v1.devices import router as devices_router
from app.api.v1.automations import router as automations_router
from app.api.v1.energy import router as energy_router
from app.api.v1.security import router as security_router
from app.api.v1.activity import router as activity_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.settings import router as settings_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(dashboard_router)
api_router.include_router(rooms_router)
api_router.include_router(devices_router)
api_router.include_router(automations_router)
api_router.include_router(energy_router)
api_router.include_router(security_router)
api_router.include_router(activity_router)
api_router.include_router(notifications_router)
api_router.include_router(settings_router)
