from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, JSON, Enum, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import enum

from app.core.database import Base


class ComponentType(enum.Enum):
    # Layout components
    CONTAINER = "container"
    GRID = "grid"
    FLEX = "flex"
    
    # Navigation
    NAVBAR = "navbar"
    SIDEBAR = "sidebar"
    BREADCRUMB = "breadcrumb"
    MENU = "menu"
    
    # Input components
    TEXT_INPUT = "text_input"
    TEXTAREA = "textarea"
    SELECT = "select"
    CHECKBOX = "checkbox"
    RADIO = "radio"
    FILE_UPLOAD = "file_upload"
    DATE_PICKER = "date_picker"
    
    # Display components
    TEXT = "text"
    HEADING = "heading"
    IMAGE = "image"
    VIDEO = "video"
    CHART = "chart"
    TABLE = "table"
    LIST = "list"
    CARD = "card"
    
    # Interactive components
    BUTTON = "button"
    LINK = "link"
    MODAL = "modal"
    TAB = "tab"
    ACCORDION = "accordion"
    
    # Advanced components
    MAP = "map"
    CALENDAR = "calendar"
    CAROUSEL = "carousel"
    FORM = "form"
    
    # Custom
    CUSTOM = "custom"


class Component(Base):
    __tablename__ = "components"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    type = Column(Enum(ComponentType), nullable=False)
    
    # Hierarchy
    app_id = Column(Integer, ForeignKey("applications.id"), nullable=False, index=True)
    parent_id = Column(Integer, ForeignKey("components.id"), nullable=True, index=True)
    
    # Positioning and layout
    position_x = Column(Float, default=0)
    position_y = Column(Float, default=0)
    width = Column(Float, default=100)
    height = Column(Float, default=50)
    z_index = Column(Integer, default=0)
    order = Column(Integer, default=0)  # Order within parent
    
    # Component properties
    props = Column(JSON, nullable=True)  # Component-specific properties
    styles = Column(JSON, nullable=True)  # CSS styles
    events = Column(JSON, nullable=True)  # Event handlers
    
    # Responsive settings
    responsive_config = Column(JSON, nullable=True)  # Breakpoint configurations
    
    # Visibility and state
    is_visible = Column(Boolean, default=True)
    is_locked = Column(Boolean, default=False)
    
    # AI generation metadata
    ai_generated = Column(Boolean, default=False)
    ai_prompt = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    application = relationship("Application", back_populates="app_components")
    parent = relationship("Component", remote_side=[id], backref="children")
    
    def __repr__(self):
        return f"<Component(id={self.id}, name='{self.name}', type='{self.type.value}')>"