from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.models import NewsletterSubscriber
from app.schemas.schemas import NewsletterSubscribeRequest, NewsletterSubscriberOut

router = APIRouter(prefix="/api/public/newsletter", tags=["Public Newsletter"])


@router.post("/subscribe", response_model=NewsletterSubscriberOut, status_code=status.HTTP_201_CREATED)
async def subscribe_newsletter(
    data: NewsletterSubscribeRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Subscribe an email to the JOTOFA newsletter.
    
    If the email already exists and is active, returns the existing subscriber.
    If the email exists but is inactive, re-activates the subscription.
    """
    # Check if email already exists
    result = await db.execute(
        select(NewsletterSubscriber).where(NewsletterSubscriber.email == data.email)
    )
    existing = result.scalar_one_or_none()

    if existing:
        if existing.is_active:
            return existing
        # Re-activate inactive subscriber
        existing.is_active = True
        existing.unsubscribed_at = None
        await db.commit()
        await db.refresh(existing)
        return existing

    # Create new subscriber
    subscriber = NewsletterSubscriber(email=data.email)
    db.add(subscriber)
    await db.commit()
    await db.refresh(subscriber)
    return subscriber


@router.post("/unsubscribe")
async def unsubscribe_newsletter(
    data: NewsletterSubscribeRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Unsubscribe an email from the JOTOFA newsletter.
    """
    result = await db.execute(
        select(NewsletterSubscriber).where(NewsletterSubscriber.email == data.email)
    )
    subscriber = result.scalar_one_or_none()

    if not subscriber:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Email not found in our newsletter list",
        )

    subscriber.is_active = False
    subscriber.unsubscribed_at = datetime.now(timezone.utc)
    await db.commit()
    return {"message": "Successfully unsubscribed"}
