import uuid
import json
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.models import User, Application, Job
from app.schemas.schemas import ApplicationOut, ApplicationUpdate, ApplicationWithJobOut
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/admin/applications", tags=["Admin - Applications"])


def parse_certificate_paths(value: str | None) -> list[str]:
    if not value:
        return []
    try:
        parsed = json.loads(value)
    except json.JSONDecodeError:
        return [value]
    return [item for item in parsed if isinstance(item, str)]


def upload_url(path: str | None) -> str | None:
    return f"/uploads/{path}" if path else None


def application_with_job_out(app: Application) -> ApplicationWithJobOut:
    certificate_paths = parse_certificate_paths(app.certificates_path)
    return ApplicationWithJobOut(
        id=app.id,
        job_id=app.job_id,
        first_name=app.first_name,
        last_name=app.last_name,
        email=app.email,
        phone=app.phone,
        resume_path=app.resume_path,
        resume_url=upload_url(app.resume_path),
        cover_letter_path=app.cover_letter_path,
        cover_letter_url=upload_url(app.cover_letter_path),
        cover_letter_text=app.cover_letter_text,
        certificates_path=app.certificates_path,
        certificate_paths=certificate_paths,
        certificate_urls=[upload_url(path) for path in certificate_paths if upload_url(path)],
        status=app.status,
        created_at=app.created_at,
        updated_at=app.updated_at,
        job_title=app.job.title if app.job else None,
        job_id_str=app.job.job_id if app.job else None,
        company_name=app.job.company_name if app.job else None,
    )


@router.get("", response_model=list[ApplicationWithJobOut])
async def list_applications(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: str = Query(None, alias="status"),
    job_id: uuid.UUID = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Application).options(selectinload(Application.job))

    if status_filter:
        query = query.where(Application.status == status_filter)

    if job_id:
        query = query.where(Application.job_id == job_id)

    query = query.order_by(Application.created_at.desc())
    query = query.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(query)
    applications = result.scalars().all()

    return [application_with_job_out(app) for app in applications]


@router.get("/{app_id}", response_model=ApplicationWithJobOut)
async def get_application(
    app_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Application).options(selectinload(Application.job)).where(Application.id == app_id)
    )
    app = result.scalar_one_or_none()
    if app is None:
        raise HTTPException(status_code=404, detail="Application not found")

    return application_with_job_out(app)


@router.put("/{app_id}", response_model=ApplicationOut)
async def update_application(
    app_id: uuid.UUID,
    app_data: ApplicationUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Application).where(Application.id == app_id))
    app = result.scalar_one_or_none()
    if app is None:
        raise HTTPException(status_code=404, detail="Application not found")

    valid_statuses = ["pending", "reviewing", "shortlisted", "rejected", "hired"]
    if app_data.status is not None:
        if app_data.status not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}",
            )

    update_data = app_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(app, field, value)

    await db.flush()

    result = await db.execute(select(Application).where(Application.id == app_id))
    return application_with_job_out(result.scalar_one())
