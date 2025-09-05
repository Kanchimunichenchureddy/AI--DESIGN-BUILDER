from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import uvicorn
import os

from app.core.config import settings
from app.core.database import init_database, close_database
from app.api.routes import auth, users, tenants, apps, components, workflows, ai_chat, files, enhanced_ai_agent, cross_platform_export
from app.middlewares.tenant import TenantMiddleware
from app.middlewares.rate_limit import RateLimitMiddleware

security = HTTPBearer()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_database()
    
    # Create upload directory if it doesn't exist
    upload_dir = settings.UPLOAD_DIR
    os.makedirs(upload_dir, exist_ok=True)
    
    yield
    # Shutdown
    await close_database()


app = FastAPI(
    title="AppForge API",
    description="AI-powered app builder backend API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Middlewares
app.add_middleware(TenantMiddleware)
app.add_middleware(RateLimitMiddleware)

# Include routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/v1/users", tags=["Users"])
app.include_router(tenants.router, prefix="/api/v1/tenants", tags=["Tenants"])
app.include_router(apps.router, prefix="/api/v1/apps", tags=["Applications"])
app.include_router(components.router, prefix="/api/v1/components", tags=["Components"])
app.include_router(workflows.router, prefix="/api/v1/workflows", tags=["Workflows"])
app.include_router(ai_chat.router, prefix="/api/v1/ai", tags=["AI Services"])
app.include_router(enhanced_ai_agent.router, prefix="/api/v1/ai", tags=["Enhanced AI Agent"])
app.include_router(cross_platform_export.router, prefix="/api/v1", tags=["Cross-Platform Export"])
app.include_router(files.router, prefix="/api/v1/files", tags=["File Management"])

# Mount static files for uploads
if os.path.exists(settings.UPLOAD_DIR):
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")


@app.get("/")
async def root():
    return {
        "message": "Welcome to AppForge API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "appforge-backend"}


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info"
    )