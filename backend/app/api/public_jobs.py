import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.models import Job, Subsidiary, Category
from app.schemas.schemas import PublicJobOut, JobDetailOut

router = APIRouter(prefix="/api/public/jobs", tags=["Public - Jobs"])


@router.get("", response_model=list[PublicJobOut])
async def list_public_jobs(
    subsidiary_key: str = Query(None, description="Filter by subsidiary key"),
    category: str = Query(None, description="Filter by category name"),
    location: str = Query(None, description="Filter by location"),
    keyword: str = Query(None, description="Search keyword"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    query = select(Job).options(
        selectinload(Job.details),
        selectinload(Job.category),
        selectinload(Job.subsidiary),
    ).where(Job.is_active == True)

    if subsidiary_key:
        query = query.join(Subsidiary, Job.subsidiary_id == Subsidiary.id).where(Subsidiary.key == subsidiary_key)

    if category:
        query = query.join(Category, Job.category_id == Category.id).where(Category.name == category)

    if location:
        query = query.where(Job.location.ilike(f"%{location}%"))

    if keyword:
        search_term = f"%{keyword}%"
        query = query.where(
            or_(
                Job.title.ilike(search_term),
                Job.job_id.ilike(search_term),
                Job.company_name.ilike(search_term),
                Job.description.ilike(search_term),
                Job.location.ilike(search_term),
            )
        )

    query = query.order_by(Job.created_at.desc())
    query = query.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(query)
    jobs = result.scalars().all()

    job_list = []
    for job in jobs:
        job_list.append(PublicJobOut(
            id=job.id,
            job_id=job.job_id,
            title=job.title,
            company_name=job.company_name,
            location=job.location,
            remote=job.remote,
            type=job.type,
            description=job.description,
            deadline=job.deadline,
            category_name=job.category.name if job.category else None,
            subsidiary_key=job.subsidiary.key if job.subsidiary else None,
            subsidiary_name=job.subsidiary.name if job.subsidiary else None,
            details=[
                JobDetailOut(
                    id=d.id,
                    section=d.section,
                    content=d.content,
                    sort_order=d.sort_order,
                ) for d in job.details
            ],
        ))

    return job_list


@router.get("/{job_id}", response_model=PublicJobOut)
async def get_public_job(
    job_id: str,
    db: AsyncSession = Depends(get_db),
):
    # Try by UUID first, then by job_id (JTG-XXX)
    query = select(Job).options(
        selectinload(Job.details),
        selectinload(Job.category),
        selectinload(Job.subsidiary),
    ).where(Job.is_active == True)

    try:
        uuid_val = uuid.UUID(job_id)
        query = query.where(Job.id == uuid_val)
    except ValueError:
        query = query.where(Job.job_id == job_id)

    result = await db.execute(query)
    job = result.scalar_one_or_none()

    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    return PublicJobOut(
        id=job.id,
        job_id=job.job_id,
        title=job.title,
        company_name=job.company_name,
        location=job.location,
        remote=job.remote,
        type=job.type,
        description=job.description,
        deadline=job.deadline,
        category_name=job.category.name if job.category else None,
        subsidiary_key=job.subsidiary.key if job.subsidiary else None,
        subsidiary_name=job.subsidiary.name if job.subsidiary else None,
        details=[
            JobDetailOut(
                id=d.id,
                section=d.section,
                content=d.content,
                sort_order=d.sort_order,
            ) for d in job.details
        ],
    )
