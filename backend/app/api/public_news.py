import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.models import NewsArticle
from app.schemas.schemas import PublicNewsArticleOut

router = APIRouter(prefix="/api/public/news", tags=["Public News"])


@router.get("", response_model=List[PublicNewsArticleOut])
async def list_published_news(
    db: AsyncSession = Depends(get_db),
):
    """List all published news articles (public)."""
    result = await db.execute(
        select(NewsArticle)
        .where(NewsArticle.is_published == True)
        .order_by(NewsArticle.published_at.desc(), NewsArticle.created_at.desc())
    )
    articles = result.scalars().all()
    return articles


@router.get("/{slug}", response_model=PublicNewsArticleOut)
async def get_news_by_slug(
    slug: str,
    db: AsyncSession = Depends(get_db),
):
    """Get a single published news article by slug (public)."""
    result = await db.execute(
        select(NewsArticle)
        .where(NewsArticle.slug == slug, NewsArticle.is_published == True)
    )
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="News article not found",
        )
    return article
