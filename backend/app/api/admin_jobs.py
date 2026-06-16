import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.models import User, Job, JobDetail
from app.schemas.schemas import (
    JobCreate, JobUpdate, JobOut, JobListOut, DashboardStats,
)
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/admin/jobs", tags=["Admin - Jobs"])


@router.get("", response_model=list[JobListOut])
async def list_jobs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    is_active: bool = None,
    search: str = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Job).options(
        selectinload(Job.category),
        selectinload(Job.subsidiary),
    )

    if is_active is not None:
        query = query.where(Job.is_active == is_active)

    if search:
        search_term = f"%{search}%"
        query = query.where(
            (Job.title.ilike(search_term)) |
            (Job.job_id.ilike(search_term)) |
            (Job.company_name.ilike(search_term)) |
            (Job.location.ilike(search_term))
        )

    query = query.order_by(Job.created_at.desc())
    query = query.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(query)
    jobs = result.scalars().all()

    # Get total count
    count_query = select(func.count(Job.id))
    if is_active is not None:
        count_query = count_query.where(Job.is_active == is_active)
    if search:
        search_term = f"%{search}%"
        count_query = count_query.where(
            (Job.title.ilike(search_term)) |
            (Job.job_id.ilike(search_term)) |
            (Job.company_name.ilike(search_term)) |
            (Job.location.ilike(search_term))
        )
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    job_list = []
    for job in jobs:
        category_name = job.category.name if job.category else None
        subsidiary_key = job.subsidiary.key if job.subsidiary else None
        job_list.append(JobListOut(
            id=job.id,
            job_id=job.job_id,
            title=job.title,
            category_id=job.category_id,
            subsidiary_id=job.subsidiary_id,
            company_name=job.company_name,
            location=job.location,
            remote=job.remote,
            type=job.type,
            deadline=job.deadline,
            is_active=job.is_active,
            category_name=category_name,
            subsidiary_key=subsidiary_key,
        ))

    return job_list


@router.post("", response_model=JobOut, status_code=status.HTTP_201_CREATED)
async def create_job(
    job_data: JobCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check job_id uniqueness
    existing = await db.execute(select(Job).where(Job.job_id == job_data.job_id))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Job ID '{job_data.job_id}' already exists",
        )

    job = Job(
        job_id=job_data.job_id,
        title=job_data.title,
        category_id=job_data.category_id,
        subsidiary_id=job_data.subsidiary_id,
        company_name=job_data.company_name,
        location=job_data.location,
        remote=job_data.remote,
        type=job_data.type,
        description=job_data.description,
        deadline=job_data.deadline,
        is_active=job_data.is_active,
    )
    db.add(job)
    await db.flush()

    for detail_data in job_data.details:
        detail = JobDetail(
            job_id=job.id,
            section=detail_data.section,
            content=detail_data.content,
            sort_order=detail_data.sort_order,
        )
        db.add(detail)

    await db.flush()

    # Reload with relationships
    result = await db.execute(
        select(Job).options(selectinload(Job.details)).where(Job.id == job.id)
    )
    job = result.scalar_one()
    return job


@router.get("/{job_id}", response_model=JobOut)
async def get_job(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Job).options(selectinload(Job.details)).where(Job.id == job_id)
    )
    job = result.scalar_one_or_none()
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.put("/{job_id}", response_model=JobOut)
async def update_job(
    job_id: uuid.UUID,
    job_data: JobUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Job).options(selectinload(Job.details)).where(Job.id == job_id)
    )
    job = result.scalar_one_or_none()
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    update_data = job_data.model_dump(exclude_unset=True, exclude={"details"})
    for field, value in update_data.items():
        setattr(job, field, value)

    # Update details if provided
    if job_data.details is not None:
        # Delete existing details
        for existing_detail in job.details:
            await db.delete(existing_detail)
        await db.flush()

        # Add new details
        for detail_data in job_data.details:
            detail = JobDetail(
                job_id=job.id,
                section=detail_data.section,
                content=detail_data.content,
                sort_order=detail_data.sort_order,
            )
            db.add(detail)

    await db.flush()

    # Reload
    result = await db.execute(
        select(Job).options(selectinload(Job.details)).where(Job.id == job_id)
    )
    job = result.scalar_one()
    return job


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    await db.delete(job)


@router.get("/dashboard/stats", response_model=DashboardStats)
async def dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_jobs = (await db.execute(select(func.count(Job.id)))).scalar()
    active_jobs = (await db.execute(select(func.count(Job.id)).where(Job.is_active == True))).scalar()
    from app.models.models import Application, Subsidiary, Category
    total_apps = (await db.execute(select(func.count(Application.id)))).scalar()
    pending_apps = (await db.execute(select(func.count(Application.id)).where(Application.status == "pending"))).scalar()
    total_subs = (await db.execute(select(func.count(Subsidiary.id)))).scalar()
    total_cats = (await db.execute(select(func.count(Category.id)))).scalar()

    return DashboardStats(
        total_jobs=total_jobs,
        active_jobs=active_jobs,
        total_applications=total_apps,
        pending_applications=pending_apps,
        total_subsidiaries=total_subs,
        total_categories=total_cats,
    )
