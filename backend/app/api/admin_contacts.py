import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.models import ContactSubmission
from app.schemas.schemas import (
    ContactSubmissionOut,
    ContactSubmissionUpdate,
)
from app.api.auth import get_current_admin_user

router = APIRouter(prefix="/api/admin/contacts", tags=["Admin Contacts"])


@router.get("", response_model=List[ContactSubmissionOut])
async def list_contacts(
    status_filter: str = None,
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """List all contact submissions (optionally filtered by status)."""
    query = select(ContactSubmission).order_by(ContactSubmission.created_at.desc())

    if status_filter:
        query = query.where(ContactSubmission.status == status_filter)

    result = await db.execute(query)
    contacts = result.scalars().all()
    return contacts


@router.get("/{contact_id}", response_model=ContactSubmissionOut)
async def get_contact(
    contact_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Get a single contact submission by ID."""
    result = await db.execute(
        select(ContactSubmission).where(ContactSubmission.id == contact_id)
    )
    contact = result.scalar_one_or_none()
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact submission not found",
        )
    return contact


@router.put("/{contact_id}", response_model=ContactSubmissionOut)
async def update_contact_status(
    contact_id: uuid.UUID,
    data: ContactSubmissionUpdate,
    db: AsyncSession = Depends(get_db),
    admin=Depends(get_current_admin_user),
):
    """Update contact submission status (new, read, replied)."""
    result = await db.execute(
        select(ContactSubmission).where(ContactSubmission.id == contact_id)
    )
    contact = result.scalar_one_or_none()
    if not contact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact submission not found",
        )

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(contact, field, value)

    await db.commit()
    await db.refresh(contact)
    return contact
