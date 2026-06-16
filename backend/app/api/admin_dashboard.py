from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.models import Application, Category, Job, Subsidiary, User
from app.schemas.schemas import DashboardStats
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/admin/dashboard", tags=["Admin - Dashboard"])


@router.get("", response_model=DashboardStats)
async def dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_jobs = (await db.execute(select(func.count(Job.id)))).scalar() or 0
    active_jobs = (
        await db.execute(select(func.count(Job.id)).where(Job.is_active == True))
    ).scalar() or 0
    total_apps = (await db.execute(select(func.count(Application.id)))).scalar() or 0
    pending_apps = (
        await db.execute(select(func.count(Application.id)).where(Application.status == "pending"))
    ).scalar() or 0
    total_subs = (await db.execute(select(func.count(Subsidiary.id)))).scalar() or 0
    total_cats = (await db.execute(select(func.count(Category.id)))).scalar() or 0

    return DashboardStats(
        total_jobs=total_jobs,
        active_jobs=active_jobs,
        total_applications=total_apps,
        pending_applications=pending_apps,
        total_subsidiaries=total_subs,
        total_categories=total_cats,
    )
