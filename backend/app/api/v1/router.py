"""
app/api/v1/router.py — aggregates all v1 routers under /api/v1.

Mounted by app.main with prefix="/api/v1". Public routers (calendar, the
study-plan/onboarding listings) require no device_id; user routers depend on
get_device_id; admin routers depend on require_admin.
"""

from __future__ import annotations

from fastapi import APIRouter

from app.api.v1 import (
    admin,
    calendar,
    chat,
    device,
    export,
    notifications,
    onboarding,
    sabbath_school,
    sermon,
    study_plan,
)

api_router = APIRouter()

# Identity + core Q&A
api_router.include_router(device.router)
api_router.include_router(chat.router)

# Verticals
api_router.include_router(sabbath_school.router)
api_router.include_router(sermon.router)
api_router.include_router(study_plan.router)
api_router.include_router(onboarding.router)

# Public + supporting
api_router.include_router(calendar.router)
api_router.include_router(notifications.router)
api_router.include_router(export.router)

# Admin (token-gated)
api_router.include_router(admin.router)
