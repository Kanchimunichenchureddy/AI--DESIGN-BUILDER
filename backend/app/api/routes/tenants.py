from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import logging

from app.core.database import get_database
from app.core.security import security
from app.schemas.auth import TenantResponse, TenantUpdate
from app.dependencies.auth import (
    get_current_user, get_current_tenant, require_admin
)
from app.models.user import User
from app.models.tenant import Tenant

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/current", response_model=TenantResponse)
async def get_current_tenant_details(
    current_tenant: Tenant = Depends(get_current_tenant)
):
    """
    Get current tenant information
    """
    return TenantResponse.from_orm(current_tenant)


@router.put("/current", response_model=TenantResponse)
async def update_current_tenant(
    tenant_update: TenantUpdate,
    current_user: User = Depends(require_admin),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Update current tenant (admin only)
    """
    try:
        # Update fields
        update_data = tenant_update.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            if hasattr(current_tenant, field):
                setattr(current_tenant, field, value)
        
        await db.commit()
        await db.refresh(current_tenant)
        
        logger.info(f"Updated tenant {current_tenant.id} by admin {current_user.id}")
        
        return TenantResponse.from_orm(current_tenant)
        
    except Exception as e:
        await db.rollback()
        logger.error(f"Error updating tenant: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update tenant"
        )


@router.get("/stats")
async def get_tenant_stats(
    current_user: User = Depends(require_admin),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Get tenant statistics (admin only)
    """
    try:
        from sqlalchemy import func
        from app.models.application import Application
        from app.models.workflow import Workflow
        
        # Count users
        result = await db.execute(
            select(func.count(User.id)).where(User.tenant_id == current_tenant.id)
        )
        user_count = result.scalar()
        
        # Count active users
        result = await db.execute(
            select(func.count(User.id)).where(
                User.tenant_id == current_tenant.id,
                User.is_active == True
            )
        )
        active_user_count = result.scalar()
        
        # Count apps
        result = await db.execute(
            select(func.count(Application.id)).where(Application.tenant_id == current_tenant.id)
        )
        app_count = result.scalar()
        
        # Count workflows
        result = await db.execute(
            select(func.count(Workflow.id)).where(Workflow.tenant_id == current_tenant.id)
        )
        workflow_count = result.scalar()
        
        return {
            "tenant_id": current_tenant.id,
            "plan": current_tenant.plan,
            "limits": {
                "max_apps": current_tenant.max_apps,
                "max_users": current_tenant.max_users,
                "max_storage_gb": current_tenant.max_storage_gb
            },
            "usage": {
                "total_users": user_count,
                "active_users": active_user_count,
                "total_apps": app_count,
                "total_workflows": workflow_count
            },
            "utilization": {
                "users": round((user_count / current_tenant.max_users) * 100, 1) if current_tenant.max_users > 0 else 0,
                "apps": round((app_count / current_tenant.max_apps) * 100, 1) if current_tenant.max_apps > 0 else 0
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting tenant stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve tenant statistics"
        )


@router.post("/regenerate-api-key")
async def regenerate_api_key(
    current_user: User = Depends(require_admin),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Regenerate tenant API key (admin only)
    """
    try:
        # Generate new API key
        new_api_key = security.generate_api_key()
        current_tenant.api_key = new_api_key
        
        await db.commit()
        
        logger.info(f"Regenerated API key for tenant {current_tenant.id} by admin {current_user.id}")
        
        return {
            "message": "API key regenerated successfully",
            "api_key": new_api_key
        }
        
    except Exception as e:
        await db.rollback()
        logger.error(f"Error regenerating API key: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to regenerate API key"
        )


@router.get("/usage-limits")
async def check_usage_limits(
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Check current usage against tenant limits
    """
    try:
        from sqlalchemy import func
        from app.models.application import Application
        
        # Count current usage
        result = await db.execute(
            select(func.count(User.id)).where(
                User.tenant_id == current_tenant.id,
                User.is_active == True
            )
        )
        user_count = result.scalar()
        
        result = await db.execute(
            select(func.count(Application.id)).where(Application.tenant_id == current_tenant.id)
        )
        app_count = result.scalar()
        
        return {
            "limits": {
                "max_users": current_tenant.max_users,
                "max_apps": current_tenant.max_apps,
                "max_storage_gb": current_tenant.max_storage_gb
            },
            "current_usage": {
                "users": user_count,
                "apps": app_count,
                "storage_gb": 0  # TODO: Implement storage calculation
            },
            "available": {
                "users": max(0, current_tenant.max_users - user_count),
                "apps": max(0, current_tenant.max_apps - app_count),
                "storage_gb": current_tenant.max_storage_gb
            },
            "limits_exceeded": {
                "users": user_count >= current_tenant.max_users,
                "apps": app_count >= current_tenant.max_apps,
                "storage": False  # TODO: Implement storage check
            }
        }
        
    except Exception as e:
        logger.error(f"Error checking usage limits: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to check usage limits"
        )


@router.get("/branding")
async def get_tenant_branding(
    current_tenant: Tenant = Depends(get_current_tenant)
):
    """
    Get tenant branding information
    """
    return {
        "name": current_tenant.name,
        "subdomain": current_tenant.subdomain,
        "domain": current_tenant.domain,
        "logo_url": current_tenant.logo_url,
        "primary_color": current_tenant.primary_color,
        "secondary_color": current_tenant.secondary_color,
        "settings": current_tenant.settings or {}
    }