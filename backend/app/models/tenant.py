from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
from typing import Optional

from app.core.database import Base


class Tenant(Base):
    __tablename__ = "tenants"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    subdomain = Column(String(100), unique=True, index=True, nullable=False)
    domain = Column(String(255), nullable=True)  # Custom domain
    
    # API Access
    api_key = Column(String(100), unique=True, index=True, nullable=False)
    is_active = Column(Boolean, default=True)
    
    # Plan and limits
    plan = Column(String(50), default="free", nullable=False)  # free, pro, enterprise
    max_apps = Column(Integer, default=5)
    max_users = Column(Integer, default=10)
    max_storage_gb = Column(Integer, default=1)
    
    # Branding
    logo_url = Column(String(500), nullable=True)
    primary_color = Column(String(7), default="#3B82F6")  # Hex color
    secondary_color = Column(String(7), default="#1F2937")
    
    # Settings
    settings = Column(JSON, nullable=True)  # JSON field for flexible settings
    
    # Contact info
    contact_email = Column(String(255), nullable=True)
    contact_phone = Column(String(20), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    users = relationship("User", back_populates="tenant")
    apps = relationship("Application", back_populates="tenant")
    workflows = relationship("Workflow", back_populates="tenant")
    chat_sessions = relationship("ChatSession", back_populates="tenant")
    
    def __repr__(self):
        return f"<Tenant(id={self.id}, name='{self.name}', subdomain='{self.subdomain}')>"