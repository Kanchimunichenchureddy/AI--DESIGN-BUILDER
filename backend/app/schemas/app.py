from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class AppType(str, Enum):
    WEB_APP = "web_app"
    MOBILE_APP = "mobile_app"
    API = "api"
    DASHBOARD = "dashboard"
    LANDING_PAGE = "landing_page"
    ECOMMERCE = "ecommerce"
    BLOG = "blog"
    CUSTOM = "custom"


class AppStatus(str, Enum):
    DRAFT = "draft"
    BUILDING = "building"
    DEPLOYED = "deployed"
    FAILED = "failed"
    ARCHIVED = "archived"


class ComponentType(str, Enum):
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


# Application Schemas
class ApplicationBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="Application name")
    description: Optional[str] = Field(None, description="Application description")
    app_type: AppType = Field(AppType.WEB_APP, description="Type of application")
    is_public: bool = Field(False, description="Whether the app is publicly accessible")


class ApplicationCreate(ApplicationBase):
    slug: Optional[str] = Field(None, min_length=3, max_length=100, description="URL slug for the app")
    config: Optional[Dict[str, Any]] = Field(None, description="Application configuration")
    theme: Optional[Dict[str, Any]] = Field(None, description="Theme and styling configuration")
    
    @validator('slug')
    def validate_slug(cls, v):
        if v:
            import re
            if not re.match(r'^[a-z0-9-]+$', v.lower()):
                raise ValueError('Slug can only contain lowercase letters, numbers, and hyphens')
            return v.lower()
        return v


class ApplicationUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    app_type: Optional[AppType] = None
    status: Optional[AppStatus] = None
    is_public: Optional[bool] = None
    slug: Optional[str] = Field(None, min_length=3, max_length=100)
    domain: Optional[str] = None
    config: Optional[Dict[str, Any]] = None
    components: Optional[Dict[str, Any]] = None
    theme: Optional[Dict[str, Any]] = None
    
    @validator('slug')
    def validate_slug(cls, v):
        if v:
            import re
            if not re.match(r'^[a-z0-9-]+$', v.lower()):
                raise ValueError('Slug can only contain lowercase letters, numbers, and hyphens')
            return v.lower()
        return v


class ApplicationResponse(ApplicationBase):
    id: int
    status: AppStatus
    tenant_id: int
    creator_id: int
    slug: Optional[str] = None
    domain: Optional[str] = None
    config: Optional[Dict[str, Any]] = None
    components: Optional[Dict[str, Any]] = None
    theme: Optional[Dict[str, Any]] = None
    export_url: Optional[str] = None
    share_token: Optional[str] = None
    view_count: int = 0
    last_accessed: Optional[datetime] = None
    ai_prompt: Optional[str] = None
    generation_model: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    deployed_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class ApplicationListResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    app_type: AppType
    status: AppStatus
    is_public: bool
    slug: Optional[str] = None
    view_count: int = 0
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Component Schemas
class ComponentBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="Component name")
    type: ComponentType = Field(..., description="Component type")


class ComponentCreate(ComponentBase):
    app_id: int = Field(..., description="Application ID this component belongs to")
    parent_id: Optional[int] = Field(None, description="Parent component ID for nested components")
    position_x: float = Field(0, description="X position in the canvas")
    position_y: float = Field(0, description="Y position in the canvas") 
    width: float = Field(100, ge=1, description="Component width")
    height: float = Field(50, ge=1, description="Component height")
    z_index: int = Field(0, description="Z-index for layering")
    order: int = Field(0, description="Order within parent component")
    props: Optional[Dict[str, Any]] = Field(None, description="Component properties")
    styles: Optional[Dict[str, Any]] = Field(None, description="CSS styles")
    events: Optional[Dict[str, Any]] = Field(None, description="Event handlers")
    responsive_config: Optional[Dict[str, Any]] = Field(None, description="Responsive configuration")
    is_visible: bool = Field(True, description="Component visibility")
    is_locked: bool = Field(False, description="Whether component is locked for editing")


class ComponentUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    type: Optional[ComponentType] = None
    parent_id: Optional[int] = None
    position_x: Optional[float] = None
    position_y: Optional[float] = None
    width: Optional[float] = Field(None, ge=1)
    height: Optional[float] = Field(None, ge=1)
    z_index: Optional[int] = None
    order: Optional[int] = None
    props: Optional[Dict[str, Any]] = None
    styles: Optional[Dict[str, Any]] = None
    events: Optional[Dict[str, Any]] = None
    responsive_config: Optional[Dict[str, Any]] = None
    is_visible: Optional[bool] = None
    is_locked: Optional[bool] = None


class ComponentResponse(ComponentBase):
    id: int
    app_id: int
    parent_id: Optional[int] = None
    position_x: float
    position_y: float
    width: float
    height: float
    z_index: int
    order: int
    props: Optional[Dict[str, Any]] = None
    styles: Optional[Dict[str, Any]] = None
    events: Optional[Dict[str, Any]] = None
    responsive_config: Optional[Dict[str, Any]] = None
    is_visible: bool
    is_locked: bool
    ai_generated: bool = False
    ai_prompt: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    children: Optional[List["ComponentResponse"]] = None  # For nested components
    
    class Config:
        from_attributes = True


# Bulk operations
class ComponentBulkCreate(BaseModel):
    app_id: int
    components: List[ComponentCreate]


class ComponentBulkUpdate(BaseModel):
    components: List[Dict[str, Any]]  # List of {id: int, updates: ComponentUpdate}


class ComponentBulkDelete(BaseModel):
    component_ids: List[int]


# App Export/Import Schemas
class AppExportRequest(BaseModel):
    include_data: bool = Field(True, description="Include app data in export")
    format: str = Field("json", description="Export format (json, zip)")


class AppExportResponse(BaseModel):
    export_url: str
    export_token: str
    expires_at: datetime


class AppImportRequest(BaseModel):
    import_data: Dict[str, Any] = Field(..., description="App data to import")
    merge_strategy: str = Field("replace", description="Strategy for merging (replace, merge)")


class AppDeployRequest(BaseModel):
    environment: str = Field("production", description="Deployment environment")
    config_overrides: Optional[Dict[str, Any]] = Field(None, description="Environment-specific config")


class AppDeployResponse(BaseModel):
    deployment_id: str
    status: str
    url: Optional[str] = None
    message: str


# File Upload Schemas
class FileUploadResponse(BaseModel):
    filename: str
    file_path: str
    file_size: int
    mime_type: str
    upload_url: str
    created_at: datetime


class FileListResponse(BaseModel):
    files: List[FileUploadResponse]
    total: int
    page: int
    per_page: int


# Search and Filter Schemas
class AppSearchRequest(BaseModel):
    query: Optional[str] = Field(None, description="Search query")
    app_type: Optional[AppType] = None
    status: Optional[AppStatus] = None
    created_after: Optional[datetime] = None
    created_before: Optional[datetime] = None
    sort_by: str = Field("created_at", description="Sort field")
    sort_order: str = Field("desc", description="Sort order (asc, desc)")


class ComponentSearchRequest(BaseModel):
    app_id: int
    query: Optional[str] = Field(None, description="Search query")
    component_type: Optional[ComponentType] = None
    parent_id: Optional[int] = None
    is_visible: Optional[bool] = None
    sort_by: str = Field("order", description="Sort field")
    sort_order: str = Field("asc", description="Sort order (asc, desc)")


# Statistics and Analytics
class AppStatsResponse(BaseModel):
    total_apps: int
    apps_by_status: Dict[str, int]
    apps_by_type: Dict[str, int]
    total_components: int
    avg_components_per_app: float
    recent_activity: List[Dict[str, Any]]


class ComponentStatsResponse(BaseModel):
    total_components: int
    components_by_type: Dict[str, int]
    nested_depth: int
    last_modified: Optional[datetime] = None