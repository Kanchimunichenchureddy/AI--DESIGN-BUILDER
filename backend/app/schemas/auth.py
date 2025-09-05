from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    ADMIN = "admin"
    USER = "user" 
    VIEWER = "viewer"


class TenantPlan(str, Enum):
    FREE = "free"
    PRO = "pro"
    ENTERPRISE = "enterprise"


# Authentication Schemas
class UserRegister(BaseModel):
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., min_length=8, description="User password (minimum 8 characters)")
    full_name: str = Field(..., min_length=1, max_length=255, description="Full name of the user")
    tenant_name: str = Field(..., min_length=1, max_length=255, description="Organization/Tenant name")
    tenant_subdomain: str = Field(..., min_length=3, max_length=50, description="Unique subdomain for tenant")
    
    @validator('tenant_subdomain')
    def validate_subdomain(cls, v):
        import re
        if not re.match(r'^[a-z0-9-]+$', v.lower()):
            raise ValueError('Subdomain can only contain lowercase letters, numbers, and hyphens')
        return v.lower()


class UserLogin(BaseModel):
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., description="User password")
    tenant_subdomain: Optional[str] = Field(None, description="Tenant subdomain (optional if using API key)")


class UserLoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserResponse"
    tenant: "TenantResponse"


class TokenRefresh(BaseModel):
    refresh_token: str = Field(..., description="Refresh token")


class PasswordReset(BaseModel):
    email: EmailStr = Field(..., description="User email address")
    tenant_subdomain: str = Field(..., description="Tenant subdomain")


class PasswordResetConfirm(BaseModel):
    token: str = Field(..., description="Reset token")
    new_password: str = Field(..., min_length=8, description="New password")


class ChangePassword(BaseModel):
    current_password: str = Field(..., description="Current password")
    new_password: str = Field(..., min_length=8, description="New password")


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole = UserRole.USER
    is_active: bool = True


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    tenant_id: int


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    phone: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None


class UserResponse(UserBase):
    id: int
    tenant_id: int
    is_verified: bool
    phone: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    last_login: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Tenant Schemas
class TenantBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    subdomain: str = Field(..., min_length=3, max_length=50)
    domain: Optional[str] = None
    contact_email: Optional[EmailStr] = None
    contact_phone: Optional[str] = None


class TenantCreate(TenantBase):
    plan: TenantPlan = TenantPlan.FREE
    primary_color: str = "#3B82F6"
    secondary_color: str = "#1F2937"


class TenantUpdate(BaseModel):
    name: Optional[str] = None
    domain: Optional[str] = None
    contact_email: Optional[EmailStr] = None
    contact_phone: Optional[str] = None
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    settings: Optional[dict] = None


class TenantResponse(TenantBase):
    id: int
    api_key: str
    is_active: bool
    plan: TenantPlan
    max_apps: int
    max_users: int
    max_storage_gb: int
    logo_url: Optional[str] = None
    primary_color: str
    secondary_color: str
    settings: Optional[dict] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None
    tenant_id: Optional[int] = None
    role: Optional[str] = None


class APIKeyCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="API key name/description")
    permissions: List[str] = Field(default=[], description="List of permissions for this API key")


class APIKeyResponse(BaseModel):
    id: int
    name: str
    key: str
    permissions: List[str]
    is_active: bool
    created_at: datetime
    last_used: Optional[datetime] = None
    
    class Config:
        from_attributes = True