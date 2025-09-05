from sqlalchemy import Column, String, DateTime, Text, ForeignKey, JSON, Enum, Boolean
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import uuid
import enum

from app.core.database import Base


class ChatRole(enum.Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class ChatContextType(enum.Enum):
    """Enum for chat context types"""
    general = "general"
    app_building = "app_building"
    component_design = "component_design"
    workflow_creation = "workflow_creation"
    code_review = "code_review"


class ChatSession(Base):
    __tablename__ = "chat_sessions"
    
    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False)
    
    # Multi-tenant support
    user_id = Column(CHAR(36), ForeignKey("users.id"), nullable=False, index=True)
    tenant_id = Column(CHAR(36), ForeignKey("tenants.id"), nullable=False, index=True)
    
    # Session metadata
    context = Column(Enum(ChatContextType), default=ChatContextType.general, nullable=False)
    app_id = Column(CHAR(36), ForeignKey("applications.id"), nullable=True, index=True)
    
    # AI model configuration
    model_provider = Column(String(50), default="openai")  # openai, anthropic, etc.
    model_name = Column(String(100), default="gpt-4")
    
    # Session settings
    is_active = Column(Boolean, default=True)
    message_count = Column(String(10), default="0")
    session_metadata = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="chat_sessions")
    tenant = relationship("Tenant", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<ChatSession(id={self.id}, user_id={self.user_id}, title='{self.title}')>"


class ChatMessage(Base):
    __tablename__ = "chat_messages"
    
    id = Column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(CHAR(36), ForeignKey("chat_sessions.id"), nullable=False, index=True)
    
    # Message content
    role = Column(Enum(ChatRole), nullable=False)
    content = Column(Text, nullable=False)
    
    # AI service metadata
    ai_provider = Column(String(50), nullable=True)  # e.g., 'openai', 'anthropic'
    ai_model = Column(String(100), nullable=True)    # e.g., 'gpt-4', 'claude-3-opus'
    tokens_used = Column(String(50), nullable=True)  # JSON string: {"input": 100, "output": 150}
    response_time_ms = Column(String(20), nullable=True)
    
    # Metadata and attachments
    message_metadata = Column(JSON, nullable=True)  # Additional message metadata
    attachments = Column(JSON, nullable=True)  # File paths/URLs
    
    # Processing status
    is_processed = Column(Boolean, default=True)
    error_message = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relationships
    session = relationship("ChatSession", back_populates="messages")
    
    def __repr__(self):
        return f"<ChatMessage(id={self.id}, session_id={self.session_id}, role='{self.role.value}')>"