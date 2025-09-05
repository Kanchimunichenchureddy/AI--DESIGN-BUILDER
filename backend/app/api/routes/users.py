from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from typing import List, Optional
import logging

from app.core.database import get_database
from app.schemas.auth import UserResponse, UserUpdate, UserRole
from app.dependencies.auth import (
    get_current_user, get_current_tenant, require_admin, require_user
)
from app.models.user import User
from app.models.tenant import Tenant

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/", response_model=List[UserResponse])
async def list_users(
    current_user: User = Depends(require_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database),
    skip: int = Query(0, ge=0, description="Number of users to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Number of users to return"),
    search: Optional[str] = Query(None, description="Search users by email or name"),
    role: Optional[UserRole] = Query(None, description="Filter by user role")
):
    """
    List users in current tenant
    """
    try:
        query = select(User).where(User.tenant_id == current_tenant.id)
        
        # Add search filter
        if search:
            search_filter = f"%{search}%"
            query = query.where(
                (User.email.ilike(search_filter)) |
                (User.full_name.ilike(search_filter))
            )
        
        # Add role filter
        if role:
            query = query.where(User.role == role.value)
        
        # Add pagination
        query = query.offset(skip).limit(limit).order_by(User.created_at.desc())
        
        result = await db.execute(query)
        users = result.scalars().all()
        
        return [UserResponse.from_orm(user) for user in users]
        
    except Exception as e:
        logger.error(f"Error listing users: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve users"
        )


@router.get("/count")
async def count_users(
    current_user: User = Depends(require_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Get user count for current tenant
    """
    try:
        result = await db.execute(
            select(func.count(User.id)).where(User.tenant_id == current_tenant.id)
        )
        count = result.scalar()
        
        return {"total_users": count}
        
    except Exception as e:
        logger.error(f"Error counting users: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to count users"
        )


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    current_user: User = Depends(require_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Get specific user by ID (within tenant)
    """
    try:
        result = await db.execute(
            select(User).where(
                and_(
                    User.id == user_id,
                    User.tenant_id == current_tenant.id
                )
            )
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return UserResponse.from_orm(user)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve user"
        )


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    user_update: UserUpdate,
    current_user: User = Depends(require_admin),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Update user (admin only)
    """
    try:
        result = await db.execute(
            select(User).where(
                and_(
                    User.id == user_id,
                    User.tenant_id == current_tenant.id
                )
            )
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Update fields
        update_data = user_update.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            if hasattr(user, field):
                if field == "role" and isinstance(value, UserRole):
                    setattr(user, field, value.value)
                else:
                    setattr(user, field, value)
        
        await db.commit()
        await db.refresh(user)
        
        logger.info(f"Updated user {user_id} by admin {current_user.id}")
        
        return UserResponse.from_orm(user)
        
    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        logger.error(f"Error updating user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user"
        )


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """
    Update current user's profile (excluding role and is_active)
    """
    try:
        # Restrict what regular users can update
        update_data = user_update.dict(exclude_unset=True)
        
        # Remove sensitive fields that only admins can change
        restricted_fields = ['role', 'is_active']
        for field in restricted_fields:
            update_data.pop(field, None)
        
        # Update allowed fields
        for field, value in update_data.items():
            if hasattr(current_user, field):
                setattr(current_user, field, value)
        
        await db.commit()
        await db.refresh(current_user)
        
        logger.info(f"User {current_user.id} updated their profile")
        
        return UserResponse.from_orm(current_user)
        
    except Exception as e:
        await db.rollback()
        logger.error(f"Error updating current user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update profile"
        )


@router.delete("/{user_id}")
async def delete_user(
    user_id: int,
    current_user: User = Depends(require_admin),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Delete user (admin only)
    """
    try:
        # Prevent self-deletion
        if user_id == current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete yourself"
            )
        
        result = await db.execute(
            select(User).where(
                and_(
                    User.id == user_id,
                    User.tenant_id == current_tenant.id
                )
            )
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Check if this is the last admin
        if user.role == "admin":
            result = await db.execute(
                select(func.count(User.id)).where(
                    and_(
                        User.tenant_id == current_tenant.id,
                        User.role == "admin",
                        User.is_active == True,
                        User.id != user_id
                    )
                )
            )
            admin_count = result.scalar()
            
            if admin_count == 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cannot delete the last admin user"
                )
        
        await db.delete(user)
        await db.commit()
        
        logger.info(f"Deleted user {user_id} by admin {current_user.id}")
        
        return {"message": "User deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        logger.error(f"Error deleting user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete user"
        )


@router.post("/{user_id}/deactivate")
async def deactivate_user(
    user_id: int,
    current_user: User = Depends(require_admin),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Deactivate user (admin only)
    """
    try:
        # Prevent self-deactivation
        if user_id == current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot deactivate yourself"
            )
        
        result = await db.execute(
            select(User).where(
                and_(
                    User.id == user_id,
                    User.tenant_id == current_tenant.id
                )
            )
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user.is_active = False
        await db.commit()
        
        logger.info(f"Deactivated user {user_id} by admin {current_user.id}")
        
        return {"message": "User deactivated successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        logger.error(f"Error deactivating user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to deactivate user"
        )


@router.post("/{user_id}/activate")
async def activate_user(
    user_id: int,
    current_user: User = Depends(require_admin),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Activate user (admin only)
    """
    try:
        result = await db.execute(
            select(User).where(
                and_(
                    User.id == user_id,
                    User.tenant_id == current_tenant.id
                )
            )
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user.is_active = True
        await db.commit()
        
        logger.info(f"Activated user {user_id} by admin {current_user.id}")
        
        return {"message": "User activated successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        logger.error(f"Error activating user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to activate user"
        )