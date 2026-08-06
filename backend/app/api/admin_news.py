import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update as sql_update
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
    page: int = 0,
    page_size: int = 10,
):
    """List all news articles (including unpublished)."""
    result = await db.execute(
        select(NewsArticle).order_by(NewsArticle.created_at.desc())
        .offset(page * page_size).limit(page_size)
    )
    articles = result.scalars().all()
    return articles


@router.get("/all", response_model=List[NewsArticleOut])
async def get_all_news(
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Get all news articles without pagination."""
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


@router.post("/bulk-delete", status_code=status.HTTP_204_NO_CONTENT)
async def bulk_delete_news(
    ids: List[uuid.UUID],
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Delete multiple news articles by IDs."""
    result = await db.execute(
        select(NewsArticle).where(NewsArticle.id.in_(ids))
    )
    articles = result.scalars().all()
    for article in articles:
        await db.delete(article)
    await db.commit()


@router.post("/bulk-publish")
async def bulk_publish_news(
    ids: List[uuid.UUID],
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Publish multiple news articles by IDs."""
    result = await db.execute(
        select(NewsArticle).where(NewsArticle.id.in_(ids))
    )
    articles = result.scalars().all()
    for article in articles:
        article.is_published = True
        article.published_at = article.published_at or __import__('datetime').datetime.now(__import__('datetime').timezone.utc)
    await db.commit()
    return {"message": f"Published {len(articles)} articles"}
