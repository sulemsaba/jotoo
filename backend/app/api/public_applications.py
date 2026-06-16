import os
import uuid
import json
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
import aiofiles

from app.database import get_db
from app.models.models import Job, Application, ContactSubmission
from app.schemas.schemas import ApplicationOut, ContactSubmissionCreate, ContactSubmissionOut
from app.config import settings

router = APIRouter(prefix="/api/public", tags=["Public - Applications & Subsidiaries"])

ALLOWED_EXTENSIONS = {".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


def validate_file(file: UploadFile) -> None:
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{ext}' not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}",
        )


async def save_upload_file(file: UploadFile, prefix: str) -> str:
    validate_file(file)

    # Ensure upload directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    ext = os.path.splitext(file.filename)[1].lower()
    filename = f"{prefix}_{uuid.uuid4().hex[:8]}{ext}"
    filepath = os.path.join(settings.UPLOAD_DIR, filename)

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 10MB.")

    async with aiofiles.open(filepath, "wb") as f:
        await f.write(content)

    return filename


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


def application_out(application: Application) -> ApplicationOut:
    certificate_paths = parse_certificate_paths(application.certificates_path)
    return ApplicationOut(
        id=application.id,
        job_id=application.job_id,
        first_name=application.first_name,
        last_name=application.last_name,
        email=application.email,
        phone=application.phone,
        resume_path=application.resume_path,
        resume_url=upload_url(application.resume_path),
        cover_letter_path=application.cover_letter_path,
        cover_letter_url=upload_url(application.cover_letter_path),
        cover_letter_text=application.cover_letter_text,
        certificates_path=application.certificates_path,
        certificate_paths=certificate_paths,
        certificate_urls=[upload_url(path) for path in certificate_paths if upload_url(path)],
        status=application.status,
        created_at=application.created_at,
        updated_at=application.updated_at,
    )


@router.post("/applications", response_model=ApplicationOut, status_code=status.HTTP_201_CREATED)
async def apply_for_job(
    job_id: uuid.UUID = Form(...),
    first_name: str = Form(...),
    last_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(None),
    resume: UploadFile = File(...),
    cover_letter: UploadFile = File(None),
    cover_letter_text: str = Form(None),
    certificates: Optional[List[UploadFile]] = File(None),
    db: AsyncSession = Depends(get_db),
):
    # Verify job exists and is active
    result = await db.execute(select(Job).where(Job.id == job_id, Job.is_active == True))
    job = result.scalar_one_or_none()
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found or no longer active")

    resume_path = await save_upload_file(resume, "resume")
    cover_letter_path = None
    certificate_paths: list[str] = []

    if cover_letter:
        cover_letter_path = await save_upload_file(cover_letter, "cover")

    if certificates:
        for cert in certificates:
            if cert.filename:
                certificate_paths.append(await save_upload_file(cert, "cert"))

    application = Application(
        job_id=job_id,
        first_name=first_name,
        last_name=last_name,
        email=email,
        phone=phone,
        resume_path=resume_path,
        cover_letter_path=cover_letter_path,
        cover_letter_text=cover_letter_text,
        certificates_path=json.dumps(certificate_paths) if certificate_paths else None,
        status="pending",
    )
    db.add(application)
    await db.flush()

    # Reload
    result = await db.execute(select(Application).where(Application.id == application.id))
    return application_out(result.scalar_one())


@router.post("/contacts", response_model=ContactSubmissionOut, status_code=status.HTTP_201_CREATED)
async def create_contact_submission(
    data: ContactSubmissionCreate,
    db: AsyncSession = Depends(get_db),
):
    contact = ContactSubmission(
        name=data.name,
        email=data.email,
        company=data.company,
        subsidiary=data.subsidiary,
        message=data.message,
        status="new",
    )
    db.add(contact)
    await db.flush()
    result = await db.execute(select(ContactSubmission).where(ContactSubmission.id == contact.id))
    return result.scalar_one()


# ─── Public Subsidiaries ───

from app.models.models import Subsidiary
from app.schemas.schemas import SubsidiaryOut
from sqlalchemy.orm import selectinload


@router.get("/subsidiaries", response_model=list[SubsidiaryOut])
async def list_public_subsidiaries(
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Subsidiary)
        .options(selectinload(Subsidiary.stats))
        .where(Subsidiary.is_active == True)
        .order_by(Subsidiary.sort_order)
    )
    return result.scalars().all()
