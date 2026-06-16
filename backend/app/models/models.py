import uuid
from datetime import date, datetime
from sqlalchemy import (
    Column, String, Text, Boolean, Integer, Date, DateTime, ForeignKey, func
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    role = Column(String(50), default="admin")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Subsidiary(Base):
    __tablename__ = "subsidiaries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    key = Column(String(50), unique=True, nullable=False, index=True)
    label = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    tagline = Column(Text, nullable=True)
    logo = Column(String(500), nullable=True)
    hero_image = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    stats = relationship("SubsidiaryStat", back_populates="subsidiary", cascade="all, delete-orphan", lazy="selectin")
    jobs = relationship("Job", back_populates="subsidiary", lazy="selectin")


class SubsidiaryStat(Base):
    __tablename__ = "subsidiary_stats"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    subsidiary_id = Column(UUID(as_uuid=True), ForeignKey("subsidiaries.id", ondelete="CASCADE"), nullable=False)
    label = Column(String(255), nullable=False)
    value = Column(String(255), nullable=False)
    sort_order = Column(Integer, default=0)

    subsidiary = relationship("Subsidiary", back_populates="stats")


class Category(Base):
    __tablename__ = "categories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), unique=True, nullable=False, index=True)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    jobs = relationship("Job", back_populates="category", lazy="selectin")


class Job(Base):
    __tablename__ = "jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = Column(String(20), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    category_id = Column(UUID(as_uuid=True), ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    subsidiary_id = Column(UUID(as_uuid=True), ForeignKey("subsidiaries.id", ondelete="SET NULL"), nullable=True)
    company_name = Column(String(255), nullable=False)
    location = Column(String(255), nullable=False)
    remote = Column(Boolean, default=False)
    type = Column(String(50), default="Full-time")
    description = Column(Text, nullable=True)
    deadline = Column(Date, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    category = relationship("Category", back_populates="jobs")
    subsidiary = relationship("Subsidiary", back_populates="jobs")
    details = relationship("JobDetail", back_populates="job", cascade="all, delete-orphan", lazy="selectin")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan", lazy="select")


class JobDetail(Base):
    __tablename__ = "job_details"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = Column(UUID(as_uuid=True), ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False)
    section = Column(String(50), nullable=False)  # 'qualifications', 'responsibilities', 'requirements', 'benefits'
    content = Column(Text, nullable=False)
    sort_order = Column(Integer, default=0)

    job = relationship("Job", back_populates="details")


class Application(Base):
    __tablename__ = "applications"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id = Column(UUID(as_uuid=True), ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False)
    first_name = Column(String(255), nullable=False)
    last_name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False, index=True)
    phone = Column(String(50), nullable=True)
    resume_path = Column(String(500), nullable=True)
    cover_letter_path = Column(String(500), nullable=True)
    cover_letter_text = Column(Text, nullable=True)
    certificates_path = Column(Text, nullable=True)
    status = Column(String(50), default="pending")  # pending, reviewing, shortlisted, rejected, hired
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    job = relationship("Job", back_populates="applications")


class ContactSubmission(Base):
    __tablename__ = "contact_submissions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False, index=True)
    company = Column(String(255), nullable=True)
    subsidiary = Column(String(255), nullable=True)
    message = Column(Text, nullable=False)
    status = Column(String(50), default="new")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class NewsArticle(Base):
    __tablename__ = "news_articles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    excerpt = Column(Text, nullable=True)
    content = Column(Text, nullable=False)
    image = Column(String(500), nullable=True)
    author = Column(String(255), default="JOTOFA Group")
    category = Column(String(100), nullable=True)
    is_published = Column(Boolean, default=False)
    published_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
