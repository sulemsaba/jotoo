import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.models import User, Subsidiary, SubsidiaryStat
from app.schemas.schemas import SubsidiaryCreate, SubsidiaryUpdate, SubsidiaryOut
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/admin/subsidiaries", tags=["Admin - Subsidiaries"])


@router.get("", response_model=list[SubsidiaryOut])
async def list_subsidiaries(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Subsidiary)
        .options(selectinload(Subsidiary.stats))
        .order_by(Subsidiary.sort_order)
    )
    return result.scalars().all()


@router.post("", response_model=SubsidiaryOut, status_code=status.HTTP_201_CREATED)
async def create_subsidiary(
    sub_data: SubsidiaryCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check key uniqueness
    existing = await db.execute(select(Subsidiary).where(Subsidiary.key == sub_data.key))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Subsidiary key '{sub_data.key}' already exists",
        )

    sub = Subsidiary(
        key=sub_data.key,
        label=sub_data.label,
        name=sub_data.name,
        tagline=sub_data.tagline,
        logo=sub_data.logo,
        hero_image=sub_data.hero_image,
        is_active=sub_data.is_active,
        sort_order=sub_data.sort_order,
    )
    db.add(sub)
    await db.flush()

    for stat_data in sub_data.stats:
        stat = SubsidiaryStat(
            subsidiary_id=sub.id,
            label=stat_data.label,
            value=stat_data.value,
            sort_order=stat_data.sort_order,
        )
        db.add(stat)

    await db.flush()

    # Reload with relationships
    result = await db.execute(
        select(Subsidiary).options(selectinload(Subsidiary.stats)).where(Subsidiary.id == sub.id)
    )
    return result.scalar_one()


@router.get("/{sub_id}", response_model=SubsidiaryOut)
async def get_subsidiary(
    sub_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Subsidiary).options(selectinload(Subsidiary.stats)).where(Subsidiary.id == sub_id)
    )
    sub = result.scalar_one_or_none()
    if sub is None:
        raise HTTPException(status_code=404, detail="Subsidiary not found")
    return sub


@router.put("/{sub_id}", response_model=SubsidiaryOut)
async def update_subsidiary(
    sub_id: uuid.UUID,
    sub_data: SubsidiaryUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Subsidiary).options(selectinload(Subsidiary.stats)).where(Subsidiary.id == sub_id)
    )
    sub = result.scalar_one_or_none()
    if sub is None:
        raise HTTPException(status_code=404, detail="Subsidiary not found")

    update_data = sub_data.model_dump(exclude_unset=True, exclude={"stats"})
    for field, value in update_data.items():
        setattr(sub, field, value)

    # Update stats if provided
    if sub_data.stats is not None:
        # Delete existing stats
        for existing_stat in sub.stats:
            await db.delete(existing_stat)
        await db.flush()

        # Add new stats
        for stat_data in sub_data.stats:
            stat = SubsidiaryStat(
                subsidiary_id=sub.id,
                label=stat_data.label,
                value=stat_data.value,
                sort_order=stat_data.sort_order,
            )
            db.add(stat)

    await db.flush()

    # Reload
    result = await db.execute(
        select(Subsidiary).options(selectinload(Subsidiary.stats)).where(Subsidiary.id == sub_id)
    )
    return result.scalar_one()


@router.delete("/{sub_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_subsidiary(
    sub_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Subsidiary).where(Subsidiary.id == sub_id))
    sub = result.scalar_one_or_none()
    if sub is None:
        raise HTTPException(status_code=404, detail="Subsidiary not found")
    await db.delete(sub)
