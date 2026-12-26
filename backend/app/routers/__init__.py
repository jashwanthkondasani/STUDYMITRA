from backend.app.routers.notes import router as notes_router
from backend.app.routers.folders import router as folders_router
from backend.app.routers.tasks import router as tasks_router
from backend.app.routers.dashboard import router as dashboard_router
from backend.app.routers.dsa import router as dsa_router
from backend.app.routers.calendar import router as calendar_router
from backend.app.routers.ai import router as ai_router
from backend.app.routers.jobs import router as jobs_router

__all__ = [
    "notes_router",
    "folders_router",
    "tasks_router",
    "dashboard_router",
    "dsa_router",
    "calendar_router",
    "ai_router",
    "jobs_router",
]

