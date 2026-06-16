import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database import create_tables, async_session
from app.utils.seed import seed_database
from app.config import settings
from app.api import (
    auth,
    admin_dashboard,
    admin_jobs,
    admin_subsidiaries,
    admin_categories,
    admin_applications,
    public_jobs,
    public_applications,
    admin_news,
    public_news,
    admin_contacts,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    await create_tables()
    # Seed database if empty
    async with async_session() as session:
        await seed_database(session)
    yield
    # Shutdown (if needed)


app = FastAPI(
    title="JOTOFA Admin API",
    description="Backend API for JOTOFA Group website and admin panel",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(admin_dashboard.router)
app.include_router(admin_jobs.router)
app.include_router(admin_subsidiaries.router)
app.include_router(admin_categories.router)
app.include_router(admin_applications.router)
app.include_router(public_jobs.router)
app.include_router(public_applications.router)
app.include_router(admin_news.router)
app.include_router(public_news.router)
app.include_router(admin_contacts.router)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR, check_dir=False), name="uploads")


@app.get("/")
async def root():
    return {"message": "JOTOFA Admin API", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "ok"}
