import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.models import NewsArticle
from app.schemas.schemas import (
    NewsArticleCreate,
    NewsArticleUpdate,
    NewsArticleOut,
)
from app.api.auth import get_current_admin_user

router = APIRouter(prefix="/api/admin/news", tags=["Admin News"])


@router.get("", response_model=List[NewsArticleOut])
async def list_news(
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """List all news articles (including unpublished)."""
    result = await db.execute(
        select(NewsArticle).order_by(NewsArticle.created_at.desc())
    )
    articles = result.scalars().all()
    return articles


@router.get("/{article_id}", response_model=NewsArticleOut)
async def get_news(
    article_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Get a single news article by ID."""
    result = await db.execute(
        select(NewsArticle).where(NewsArticle.id == article_id)
    )
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="News article not found",
        )
    return article


@router.post("", response_model=NewsArticleOut, status_code=status.HTTP_201_CREATED)
async def create_news(
    data: NewsArticleCreate,
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Create a new news article."""
    # Check slug uniqueness
    existing = await db.execute(
        select(NewsArticle).where(NewsArticle.slug == data.slug)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A news article with this slug already exists",
        )

    article = NewsArticle(**data.model_dump())
    db.add(article)
    await db.commit()
    await db.refresh(article)
    return article


@router.put("/{article_id}", response_model=NewsArticleOut)
async def update_news(
    article_id: uuid.UUID,
    data: NewsArticleUpdate,
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Update a news article."""
    result = await db.execute(
        select(NewsArticle).where(NewsArticle.id == article_id)
    )
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="News article not found",
        )

    # If slug is changing, check uniqueness
    if data.slug and data.slug != article.slug:
        existing = await db.execute(
            select(NewsArticle).where(NewsArticle.slug == data.slug)
        )
        if existing.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A news article with this slug already exists",
            )

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(article, field, value)

    await db.commit()
    await db.refresh(article)
    return article


@router.delete("/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_news(
    article_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Delete a news article."""
    result = await db.execute(
        select(NewsArticle).where(NewsArticle.id == article_id)
    )
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="News article not found",
        )

    await db.delete(article)
    await db.commit()
