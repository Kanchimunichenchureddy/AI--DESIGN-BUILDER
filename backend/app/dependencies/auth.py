from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
import logging

from app.core.database import get_database
from app.core.security import security as security_utils
from app.models.user import User
from app.models.tenant import Tenant
from app.schemas.auth import TokenData, UserResponse, TenantResponse

logger = logging.getLogger(__name__)

# Security scheme
security = HTTPBearer(auto_error=False)


async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_database)
) -> User:
    """
    Get current authenticated user from JWT token
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    if not credentials:
        raise credentials_exception
    
    try:
        # Verify token
        payload = security_utils.verify_token(credentials.credentials)
        user_id: int = payload.get("sub")
        tenant_id: int = payload.get("tenant_id")
        role: str = payload.get("role")
        token_type: str = payload.get("type")
        
        if user_id is None or token_type != "access":
            raise credentials_exception
            
        token_data = TokenData(user_id=user_id, tenant_id=tenant_id, role=role)
        
    except Exception as e:
        logger.error(f"Token validation error: {e}")
        raise credentials_exception
    
    # Get user from database
    try:
        result = await db.execute(
            select(User).where(User.id == token_data.user_id)
        )
        user = result.scalar_one_or_none()
        
        if user is None:
            raise credentials_exception
            
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Inactive user"
            )
        
        # Verify tenant matches
        if user.tenant_id != token_data.tenant_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid tenant access"
            )
        
        # Store user info in request state for middleware access
        request.state.current_user = user
        request.state.user_id = user.id
        request.state.tenant_id = user.tenant_id
        request.state.user_role = user.role
        
        return user
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Database error while getting user: {e}")
        raise credentials_exception


async def get_current_tenant(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
) -> Tenant:
    """
    Get current tenant for the authenticated user
    """
    try:
        result = await db.execute(
            select(Tenant).where(Tenant.id == current_user.tenant_id)
        )
        tenant = result.scalar_one_or_none()
        
        if tenant is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Tenant not found"
            )
            
        if not tenant.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Tenant is inactive"
            )
        
        return tenant
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting tenant: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not retrieve tenant information"
        )


def require_role(required_role: str):
    """
    Dependency factory to require specific user role
    """
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        role_hierarchy = {
            "viewer": 1,
            "user": 2,  
            "admin": 3
        }
        
        user_level = role_hierarchy.get(current_user.role, 0)
        required_level = role_hierarchy.get(required_role, 999)
        
        if user_level < required_level:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Insufficient permissions. Required role: {required_role}"
            )
        
        return current_user
    
    return role_checker


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """
    Require admin role
    """
    return require_role("admin")(current_user)


def require_user(current_user: User = Depends(get_current_user)) -> User:
    """
    Require user role or higher
    """
    return require_role("user")(current_user)


async def get_user_from_api_key(
    request: Request,
    db: AsyncSession = Depends(get_database)
) -> Optional[User]:
    """
    Get user from API key (alternative authentication method)
    """
    api_key = request.headers.get("X-API-Key")
    
    if not api_key:
        return None
    
    try:
        # Get tenant by API key
        result = await db.execute(
            select(Tenant).where(Tenant.api_key == api_key)
        )
        tenant = result.scalar_one_or_none()
        
        if not tenant or not tenant.is_active:
            return None
        
        # For API key access, we can create a virtual admin user
        # or get the first admin user of the tenant
        result = await db.execute(
            select(User).where(
                User.tenant_id == tenant.id,
                User.role == "admin",
                User.is_active == True
            ).limit(1)
        )
        user = result.scalar_one_or_none()
        
        if user:
            # Store API key context
            request.state.current_user = user
            request.state.user_id = user.id
            request.state.tenant_id = user.tenant_id
            request.state.user_role = user.role
            request.state.auth_method = "api_key"
        
        return user
        
    except Exception as e:
        logger.error(f"Error authenticating with API key: {e}")
        return None


async def get_optional_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_database)
) -> Optional[User]:
    """
    Get current user but don't require authentication
    """
    # Try JWT token first
    if credentials:
        try:
            return await get_current_user(request, credentials, db)
        except HTTPException:
            pass
    
    # Try API key
    try:
        return await get_user_from_api_key(request, db)
    except:
        pass
    
    return None