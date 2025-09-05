from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import enum

from app.core.database import Base


class AppStatus(enum.Enum):
    DRAFT = "draft"
    BUILDING = "building"
    DEPLOYED = "deployed"
    FAILED = "failed"
    ARCHIVED = "archived"


class AppType(enum.Enum):
    WEB_APP = "web_app"
    MOBILE_APP = "mobile_app"
    API = "api"
    DASHBOARD = "dashboard"
    LANDING_PAGE = "landing_page"
    ECOMMERCE = "ecommerce"
    BLOG = "blog"
    CUSTOM = "custom"


class Application(Base):
    __tablename__ = "applications"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    
    # App configuration
    app_type = Column(Enum(AppType), default=AppType.WEB_APP, nullable=False)
    status = Column(Enum(AppStatus), default=AppStatus.DRAFT, nullable=False)
    
    # Multi-tenant support
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False, index=True)
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    # App structure and data
    config = Column(JSON, nullable=True)  # App configuration
    components = Column(JSON, nullable=True)  # Component definitions
    theme = Column(JSON, nullable=True)  # Theme and styling
    
    # Deployment
    slug = Column(String(100), nullable=True, index=True)  # URL slug
    domain = Column(String(255), nullable=True)  # Custom domain
    is_public = Column(Boolean, default=False)
    
    # Export and sharing
    export_url = Column(String(500), nullable=True)
    share_token = Column(String(100), nullable=True, index=True)
    
    # Analytics
    view_count = Column(Integer, default=0)
    last_accessed = Column(DateTime(timezone=True), nullable=True)
    
    # AI Generation metadata
    ai_prompt = Column(Text, nullable=True)  # Original AI prompt used
    generation_model = Column(String(50), nullable=True)  # LLM model used
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    deployed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    tenant = relationship("Tenant", back_populates="apps")
    creator = relationship("User", back_populates="apps")
    app_components = relationship("Component", back_populates="application", cascade="all, delete-orphan")
    workflows = relationship("Workflow", back_populates="application")
    
    def __repr__(self):
        return f"<Application(id={self.id}, name='{self.name}', status='{self.status.value}')>"