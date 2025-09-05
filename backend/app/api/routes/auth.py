from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
import logging

from app.core.database import get_database
from app.schemas.auth import (
    UserRegister, UserLogin, UserLoginResponse, TokenRefresh,
    PasswordReset, PasswordResetConfirm, ChangePassword,
    UserResponse, TenantResponse, Token
)
from app.services.auth_service import AuthService
from app.dependencies.auth import (
    get_current_user, get_current_tenant, get_optional_user,
    require_admin, security
)
from app.models.user import User
from app.models.tenant import Tenant

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/register", response_model=UserLoginResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_database)
):
    """
    Register new user and create tenant (for organization's first user)
    """
    try:
        user, tenant = await AuthService.register_user_and_tenant(user_data, db)
        
        # Create tokens
        tokens = AuthService.create_access_tokens(user, tenant)
        
        return UserLoginResponse(
            access_token=tokens["access_token"],
            refresh_token=tokens["refresh_token"],
            token_type=tokens["token_type"],
            expires_in=tokens["expires_in"],
            user=UserResponse.from_orm(user),
            tenant=TenantResponse.from_orm(tenant)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed"
        )


@router.post("/login", response_model=UserLoginResponse)
async def login(
    login_data: UserLogin,
    db: AsyncSession = Depends(get_database)
):
    """
    Authenticate user and return tokens
    """
    try:
        result = await AuthService.authenticate_user(
            email=login_data.email,
            password=login_data.password,
            tenant_subdomain=login_data.tenant_subdomain,
            db=db
        )
        
        if not result:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email, password, or tenant",
                headers={"WWW-Authenticate": "Bearer"}
            )
        
        user, tenant = result
        
        # Refresh objects to ensure all attributes are loaded
        await db.refresh(user)
        await db.refresh(tenant)
        
        # Create tokens
        tokens = AuthService.create_access_tokens(user, tenant)
        
        # Convert to dict to avoid greenlet issues
        user_dict = {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "is_active": user.is_active,
            "tenant_id": user.tenant_id,
            "is_verified": user.is_verified,
            "phone": user.phone,
            "bio": user.bio,
            "avatar_url": user.avatar_url,
            "created_at": user.created_at,
            "updated_at": user.updated_at,
            "last_login": user.last_login
        }
        
        tenant_dict = {
            "id": tenant.id,
            "name": tenant.name,
            "subdomain": tenant.subdomain,
            "domain": tenant.domain,
            "contact_email": tenant.contact_email,
            "contact_phone": tenant.contact_phone,
            "api_key": tenant.api_key,
            "is_active": tenant.is_active,
            "plan": tenant.plan,
            "max_apps": tenant.max_apps,
            "max_users": tenant.max_users,
            "max_storage_gb": tenant.max_storage_gb,
            "logo_url": tenant.logo_url,
            "primary_color": tenant.primary_color,
            "secondary_color": tenant.secondary_color,
            "settings": tenant.settings,
            "created_at": tenant.created_at,
            "updated_at": tenant.updated_at
        }
        
        return UserLoginResponse(
            access_token=tokens["access_token"],
            refresh_token=tokens["refresh_token"],
            token_type=tokens["token_type"],
            expires_in=tokens["expires_in"],
            user=UserResponse(**user_dict),
            tenant=TenantResponse(**tenant_dict)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed"
        )


@router.post("/refresh", response_model=Token)
async def refresh_token(
    token_data: TokenRefresh,
    db: AsyncSession = Depends(get_database)
):
    """
    Refresh access token using refresh token
    """
    try:
        tokens = await AuthService.refresh_access_token(
            refresh_token=token_data.refresh_token,
            db=db
        )
        
        if not tokens:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
                headers={"WWW-Authenticate": "Bearer"}
            )
        
        return Token(
            access_token=tokens["access_token"],
            token_type=tokens["token_type"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Token refresh error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Token refresh failed"
        )


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """
    Get current user information
    """
    return UserResponse.from_orm(current_user)


@router.get("/tenant", response_model=TenantResponse)
async def get_current_tenant_info(
    current_tenant: Tenant = Depends(get_current_tenant)
):
    """
    Get current tenant information
    """
    return TenantResponse.from_orm(current_tenant)


@router.post("/change-password")
async def change_password(
    password_data: ChangePassword,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """
    Change user password
    """
    try:
        await AuthService.change_password(
            user=current_user,
            current_password=password_data.current_password,
            new_password=password_data.new_password,
            db=db
        )
        
        return {"message": "Password changed successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Password change error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Password change failed"
        )


@router.post("/logout")
async def logout(
    current_user: User = Depends(get_current_user)
):
    """
    Logout user (client should discard tokens)
    """
    return {"message": "Logged out successfully"}


@router.get("/validate-token")
async def validate_token(
    current_user: User = Depends(get_current_user)
):
    """
    Validate current token and return user info
    """
    return {
        "valid": True,
        "user_id": current_user.id,
        "tenant_id": current_user.tenant_id,
        "role": current_user.role
    }


# Admin-only routes
@router.post("/admin/create-user", response_model=UserResponse)
async def admin_create_user(
    user_data: dict,  # We'll accept flexible user data
    current_user: User = Depends(require_admin),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """
    Create new user in current tenant (admin only)
    """
    try:
        from app.schemas.auth import UserCreate, UserRole
        
        # Validate and create UserCreate object
        user_create = UserCreate(
            email=user_data["email"],
            password=user_data["password"],
            full_name=user_data["full_name"],
            role=UserRole(user_data.get("role", "user")),
            is_active=user_data.get("is_active", True),
            tenant_id=current_tenant.id
        )
        
        user = await AuthService.create_user_in_tenant(user_create, db)
        
        return UserResponse.from_orm(user)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Admin user creation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="User creation failed"
        )


# API Key authentication endpoints
@router.get("/api-key/validate")
async def validate_api_key(
    request: Request,
    db: AsyncSession = Depends(get_database)
):
    """
    Validate API key and return tenant info
    """
    from app.dependencies.auth import get_user_from_api_key
    
    user = await get_user_from_api_key(request, db)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key"
        )
    
    return {
        "valid": True,
        "tenant_id": user.tenant_id,
        "user_id": user.id
    }