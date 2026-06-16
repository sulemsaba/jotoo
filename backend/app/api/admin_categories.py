import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.models import User, Category
from app.schemas.schemas import CategoryCreate, CategoryUpdate, CategoryOut
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/admin/categories", tags=["Admin - Categories"])


@router.get("", response_model=list[CategoryOut])
async def list_categories(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Category).order_by(Category.sort_order)
    )
    return result.scalars().all()


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
async def create_category(
    cat_data: CategoryCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = await db.execute(select(Category).where(Category.name == cat_data.name))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Category '{cat_data.name}' already exists",
        )

    cat = Category(
        name=cat_data.name,
        is_active=cat_data.is_active,
        sort_order=cat_data.sort_order,
    )
    db.add(cat)
    await db.flush()

    # Reload
    result = await db.execute(select(Category).where(Category.id == cat.id))
    return result.scalar_one()


@router.get("/{cat_id}", response_model=CategoryOut)
async def get_category(
    cat_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Category).where(Category.id == cat_id))
    cat = result.scalar_one_or_none()
    if cat is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return cat


@router.put("/{cat_id}", response_model=CategoryOut)
async def update_category(
    cat_id: uuid.UUID,
    cat_data: CategoryUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Category).where(Category.id == cat_id))
    cat = result.scalar_one_or_none()
    if cat is None:
        raise HTTPException(status_code=404, detail="Category not found")

    # Check name uniqueness if changing
    if cat_data.name is not None and cat_data.name != cat.name:
        existing = await db.execute(select(Category).where(Category.name == cat_data.name))
        if existing.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Category '{cat_data.name}' already exists",
            )

    update_data = cat_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(cat, field, value)

    await db.flush()

    # Reload
    result = await db.execute(select(Category).where(Category.id == cat_id))
    return result.scalar_one()


@router.delete("/{cat_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    cat_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Category).where(Category.id == cat_id))
    cat = result.scalar_one_or_none()
    if cat is None:
        raise HTTPException(status_code=404, detail="Category not found")
    await db.delete(cat)
