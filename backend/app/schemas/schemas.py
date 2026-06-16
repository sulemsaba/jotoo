import uuid
from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


# ─── Auth Schemas ───

class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


class UserOut(BaseModel):
    id: uuid.UUID
    email: str
    name: str
    role: str
    is_active: bool
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Subsidiary Schemas ───

class SubsidiaryStatOut(BaseModel):
    id: uuid.UUID
    label: str
    value: str
    sort_order: int

    model_config = {"from_attributes": True}


class SubsidiaryStatCreate(BaseModel):
    label: str
    value: str
    sort_order: int = 0


class SubsidiaryBase(BaseModel):
    key: str
    label: str
    name: str
    tagline: Optional[str] = None
    logo: Optional[str] = None
    hero_image: Optional[str] = None
    is_active: bool = True
    sort_order: int = 0


class SubsidiaryCreate(SubsidiaryBase):
    stats: List[SubsidiaryStatCreate] = []


class SubsidiaryUpdate(BaseModel):
    key: Optional[str] = None
    label: Optional[str] = None
    name: Optional[str] = None
    tagline: Optional[str] = None
    logo: Optional[str] = None
    hero_image: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None
    stats: Optional[List[SubsidiaryStatCreate]] = None


class SubsidiaryOut(SubsidiaryBase):
    id: uuid.UUID
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    stats: List[SubsidiaryStatOut] = []

    model_config = {"from_attributes": True}


# ─── Category Schemas ───

class CategoryBase(BaseModel):
    name: str
    is_active: bool = True
    sort_order: int = 0


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None


class CategoryOut(CategoryBase):
    id: uuid.UUID
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Job Detail Schemas ───

class JobDetailOut(BaseModel):
    id: uuid.UUID
    section: str
    content: str
    sort_order: int

    model_config = {"from_attributes": True}


class JobDetailCreate(BaseModel):
    section: str  # 'qualifications', 'responsibilities', 'requirements', 'benefits'
    content: str
    sort_order: int = 0


# ─── Job Schemas ───

class JobBase(BaseModel):
    job_id: str
    title: str
    category_id: Optional[uuid.UUID] = None
    subsidiary_id: Optional[uuid.UUID] = None
    company_name: str
    location: str
    remote: bool = False
    type: str = "Full-time"
    description: Optional[str] = None
    deadline: Optional[date] = None
    is_active: bool = True


class JobCreate(JobBase):
    details: List[JobDetailCreate] = []


class JobUpdate(BaseModel):
    job_id: Optional[str] = None
    title: Optional[str] = None
    category_id: Optional[uuid.UUID] = None
    subsidiary_id: Optional[uuid.UUID] = None
    company_name: Optional[str] = None
    location: Optional[str] = None
    remote: Optional[bool] = None
    type: Optional[str] = None
    description: Optional[str] = None
    deadline: Optional[date] = None
    is_active: Optional[bool] = None
    details: Optional[List[JobDetailCreate]] = None


class JobOut(JobBase):
    id: uuid.UUID
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    details: List[JobDetailOut] = []

    model_config = {"from_attributes": True}


class JobListOut(BaseModel):
    id: uuid.UUID
    job_id: str
    title: str
    category_id: Optional[uuid.UUID] = None
    subsidiary_id: Optional[uuid.UUID] = None
    company_name: str
    location: str
    remote: bool
    type: str
    deadline: Optional[date] = None
    is_active: bool
    category_name: Optional[str] = None
    subsidiary_key: Optional[str] = None

    model_config = {"from_attributes": True}


# ─── Public Job Detail ───

class PublicJobOut(BaseModel):
    id: uuid.UUID
    job_id: str
    title: str
    company_name: str
    location: str
    remote: bool
    type: str
    description: Optional[str] = None
    deadline: Optional[date] = None
    category_name: Optional[str] = None
    subsidiary_key: Optional[str] = None
    subsidiary_name: Optional[str] = None
    details: List[JobDetailOut] = []

    model_config = {"from_attributes": True}


# ─── Application Schemas ───

class ApplicationCreate(BaseModel):
    job_id: uuid.UUID
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None


class ApplicationUpdate(BaseModel):
    status: Optional[str] = None  # pending, reviewing, shortlisted, rejected, hired


class ApplicationOut(BaseModel):
    id: uuid.UUID
    job_id: uuid.UUID
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    resume_path: Optional[str] = None
    resume_url: Optional[str] = None
    cover_letter_path: Optional[str] = None
    cover_letter_url: Optional[str] = None
    cover_letter_text: Optional[str] = None
    certificates_path: Optional[str] = None
    certificate_paths: List[str] = Field(default_factory=list)
    certificate_urls: List[str] = Field(default_factory=list)
    status: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ApplicationWithJobOut(ApplicationOut):
    job_title: Optional[str] = None
    job_id_str: Optional[str] = None  # The JTG-XXX identifier
    company_name: Optional[str] = None


# ─── Contact Submissions ───

class ContactSubmissionCreate(BaseModel):
    name: str = Field(..., min_length=1)
    email: EmailStr
    company: Optional[str] = None
    subsidiary: Optional[str] = None
    message: str = Field(..., min_length=1)


class ContactSubmissionOut(ContactSubmissionCreate):
    id: uuid.UUID
    status: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Dashboard ───

class DashboardStats(BaseModel):
    total_jobs: int
    active_jobs: int
    total_applications: int
    pending_applications: int
    total_subsidiaries: int
    total_categories: int


# ─── Pagination ───

class PaginatedResponse(BaseModel):
    items: List
    total: int
    page: int
    page_size: int
    total_pages: int


# ─── News Article Schemas ───

class NewsArticleCreate(BaseModel):
    title: str
    slug: str
    excerpt: Optional[str] = None
    content: str
    image: Optional[str] = None
    author: str = "JOTOFA Group"
    category: Optional[str] = None
    is_published: bool = False
    published_at: Optional[datetime] = None


class NewsArticleUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    image: Optional[str] = None
    author: Optional[str] = None
    category: Optional[str] = None
    is_published: Optional[bool] = None
    published_at: Optional[datetime] = None


class NewsArticleOut(BaseModel):
    id: uuid.UUID
    title: str
    slug: str
    excerpt: Optional[str] = None
    content: str
    image: Optional[str] = None
    author: str
    category: Optional[str] = None
    is_published: bool
    published_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class PublicNewsArticleOut(BaseModel):
    id: uuid.UUID
    title: str
    slug: str
    excerpt: Optional[str] = None
    content: str
    image: Optional[str] = None
    author: str
    category: Optional[str] = None
    published_at: Optional[datetime] = None
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ContactSubmissionUpdate(BaseModel):
    status: Optional[str] = None  # new, read, replied
