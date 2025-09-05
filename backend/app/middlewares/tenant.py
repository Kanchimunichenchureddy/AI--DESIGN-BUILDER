from fastapi import Request, HTTPException, status, Depends
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import logging

from app.core.database import get_database
from app.models.tenant import Tenant

logger = logging.getLogger(__name__)


class TenantMiddleware(BaseHTTPMiddleware):
    """Middleware to handle multi-tenant context"""
    
    async def dispatch(self, request: Request, call_next):
        # Skip tenant validation for certain paths
        skip_paths = [
            "/docs",
            "/redoc", 
            "/openapi.json",
            "/health",
            "/api/v1/auth/register",
            "/"
        ]
        
        if any(request.url.path.startswith(path) for path in skip_paths):
            return await call_next(request)
        
        # Extract tenant info from headers or subdomain
        tenant_id = None
        api_key = None
        
        # Check for API key in headers
        if "X-API-Key" in request.headers:
            api_key = request.headers["X-API-Key"]
            tenant_id = await self._get_tenant_from_api_key(api_key)
        
        # Check for tenant in authorization header (from JWT)
        elif "Authorization" in request.headers:
            # Tenant will be extracted from JWT in auth dependencies
            pass
        
        # Check for tenant in subdomain
        elif "X-Tenant-ID" in request.headers:
            tenant_id = request.headers["X-Tenant-ID"]
        
        # Add tenant context to request state
        request.state.tenant_id = tenant_id
        request.state.api_key = api_key
        
        try:
            response = await call_next(request)
            return response
        except Exception as e:
            logger.error(f"Error in TenantMiddleware: {e}")
            return JSONResponse(
                status_code=500,
                content={"detail": "Internal server error"}
            )
    
    async def _get_tenant_from_api_key(self, api_key: str) -> str:
        """Get tenant ID from API key"""
        try:
            # Get database session
            async for db in get_database():
                result = await db.execute(
                    select(Tenant).where(Tenant.api_key == api_key)
                )
                tenant = result.scalar_one_or_none()
                return str(tenant.id) if tenant else None
        except Exception as e:
            logger.error(f"Error getting tenant from API key: {e}")
            return None