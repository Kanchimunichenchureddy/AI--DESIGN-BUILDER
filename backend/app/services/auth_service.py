from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from datetime import datetime, timedelta
from typing import Optional, Tuple
import logging

from app.models.user import User
from app.models.tenant import Tenant
from app.schemas.auth import (
    UserRegister, UserLogin, UserCreate, TenantCreate,
    UserResponse, TenantResponse, UserLoginResponse
)
from app.core.security import security
from app.core.config import settings

logger = logging.getLogger(__name__)


class AuthService:
    
    @staticmethod
    async def register_user_and_tenant(
        user_data: UserRegister,
        db: AsyncSession
    ) -> Tuple[User, Tenant]:
        """
        Register new user and create tenant (for first user of organization)
        """
        try:
            # Check if subdomain already exists
            result = await db.execute(
                select(Tenant).where(Tenant.subdomain == user_data.tenant_subdomain)
            )
            existing_tenant = result.scalar_one_or_none()
            
            if existing_tenant:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Subdomain already exists"
                )
            
            # Check if email already exists
            result = await db.execute(
                select(User).where(User.email == user_data.email)
            )
            existing_user = result.scalar_one_or_none()
            
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Email already registered"
                )
            
            # Create tenant first
            tenant_create_data = TenantCreate(
                name=user_data.tenant_name,
                subdomain=user_data.tenant_subdomain
            )
            
            tenant = Tenant(
                name=tenant_create_data.name,
                subdomain=tenant_create_data.subdomain,
                domain=tenant_create_data.domain,
                contact_email=tenant_create_data.contact_email,
                contact_phone=tenant_create_data.contact_phone,
                api_key=security.generate_api_key(),
                plan=tenant_create_data.plan.value,
                primary_color=tenant_create_data.primary_color,
                secondary_color=tenant_create_data.secondary_color,
                is_active=True
            )
            
            db.add(tenant)
            await db.flush()  # Get the tenant ID
            
            # Create user as admin of the new tenant
            hashed_password = security.get_password_hash(user_data.password)
            
            user = User(
                email=user_data.email,
                hashed_password=hashed_password,
                full_name=user_data.full_name,
                tenant_id=tenant.id,
                role="admin",  # First user is admin
                is_active=True,
                is_verified=True  # Auto-verify first user
            )
            
            db.add(user)
            await db.commit()
            await db.refresh(user)
            await db.refresh(tenant)
            
            logger.info(f"Created new user and tenant: {user.email} / {tenant.subdomain}")
            
            return user, tenant
            
        except IntegrityError as e:
            await db.rollback()
            logger.error(f"Integrity error during registration: {e}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Registration failed due to data conflict"
            )
        except HTTPException:
            await db.rollback()
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error during user registration: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Registration failed"
            )
    
    @staticmethod
    async def create_user_in_tenant(
        user_data: UserCreate,
        db: AsyncSession
    ) -> User:
        """
        Create a new user within an existing tenant
        """
        try:
            # Check if email already exists
            result = await db.execute(
                select(User).where(User.email == user_data.email)
            )
            existing_user = result.scalar_one_or_none()
            
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Email already registered"
                )
            
            # Verify tenant exists
            result = await db.execute(
                select(Tenant).where(Tenant.id == user_data.tenant_id)
            )
            tenant = result.scalar_one_or_none()
            
            if not tenant:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Tenant not found"
                )
            
            # Create user
            hashed_password = security.get_password_hash(user_data.password)
            
            user = User(
                email=user_data.email,
                hashed_password=hashed_password,
                full_name=user_data.full_name,
                tenant_id=user_data.tenant_id,
                role=user_data.role.value,
                is_active=user_data.is_active
            )
            
            db.add(user)
            await db.commit()
            await db.refresh(user)
            
            logger.info(f"Created new user: {user.email} in tenant: {user_data.tenant_id}")
            
            return user
            
        except HTTPException:
            await db.rollback()
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error creating user: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="User creation failed"
            )
    
    @staticmethod
    async def authenticate_user(
        email: str,
        password: str,
        tenant_subdomain: Optional[str],
        db: AsyncSession
    ) -> Optional[Tuple[User, Tenant]]:
        """
        Authenticate user with email, password and optional tenant
        """
        try:
            # Build query conditions
            query_conditions = [User.email == email]
            
            # If tenant subdomain is provided, join with tenant
            if tenant_subdomain:
                result = await db.execute(
                    select(User, Tenant).join(Tenant).where(
                        and_(
                            User.email == email,
                            Tenant.subdomain == tenant_subdomain,
                            User.is_active == True,
                            Tenant.is_active == True
                        )
                    )
                )
                user_tenant = result.first()
                
                if not user_tenant:
                    return None
                
                user, tenant = user_tenant
            else:
                # Get user and their tenant
                result = await db.execute(
                    select(User).where(
                        and_(
                            User.email == email,
                            User.is_active == True
                        )
                    )
                )
                user = result.scalar_one_or_none()
                
                if not user:
                    return None
                
                # Get tenant
                result = await db.execute(
                    select(Tenant).where(
                        and_(
                            Tenant.id == user.tenant_id,
                            Tenant.is_active == True
                        )
                    )
                )
                tenant = result.scalar_one_or_none()
                
                if not tenant:
                    return None
            
            # Verify password
            if not security.verify_password(password, user.hashed_password):
                return None
            
            # Update last login
            user.last_login = datetime.utcnow()
            await db.commit()
            
            return user, tenant
            
        except Exception as e:
            logger.error(f"Authentication error: {e}")
            return None
    
    @staticmethod
    def create_access_tokens(
        user: User,
        tenant: Tenant
    ) -> dict:
        """
        Create access and refresh tokens for user
        """
        # Create access token
        access_token = security.create_access_token(
            subject=user.id,
            tenant_id=tenant.id,
            role=user.role
        )
        
        # Create refresh token
        refresh_token = security.create_refresh_token(
            subject=user.id,
            tenant_id=tenant.id
        )
        
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
        }
    
    @staticmethod
    async def refresh_access_token(
        refresh_token: str,
        db: AsyncSession
    ) -> Optional[dict]:
        """
        Create new access token from refresh token
        """
        try:
            # Verify refresh token
            payload = security.verify_token(refresh_token)
            user_id = payload.get("sub")
            tenant_id = payload.get("tenant_id")
            token_type = payload.get("type")
            
            if token_type != "refresh":
                return None
            
            # Get user and tenant
            result = await db.execute(
                select(User).where(
                    and_(
                        User.id == user_id,
                        User.tenant_id == tenant_id,
                        User.is_active == True
                    )
                )
            )
            user = result.scalar_one_or_none()
            
            if not user:
                return None
            
            result = await db.execute(
                select(Tenant).where(
                    and_(
                        Tenant.id == tenant_id,
                        Tenant.is_active == True
                    )
                )
            )
            tenant = result.scalar_one_or_none()
            
            if not tenant:
                return None
            
            # Create new tokens
            return AuthService.create_access_tokens(user, tenant)
            
        except Exception as e:
            logger.error(f"Token refresh error: {e}")
            return None
    
    @staticmethod
    async def get_user_by_id(
        user_id: int,
        db: AsyncSession
    ) -> Optional[User]:
        """
        Get user by ID
        """
        try:
            result = await db.execute(
                select(User).where(User.id == user_id)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error getting user by ID: {e}")
            return None
    
    @staticmethod
    async def change_password(
        user: User,
        current_password: str,
        new_password: str,
        db: AsyncSession
    ) -> bool:
        """
        Change user password
        """
        try:
            # Verify current password
            if not security.verify_password(current_password, user.hashed_password):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Current password is incorrect"
                )
            
            # Update password
            user.hashed_password = security.get_password_hash(new_password)
            await db.commit()
            
            logger.info(f"Password changed for user: {user.email}")
            return True
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error changing password: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Password change failed"
            )