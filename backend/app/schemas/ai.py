from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any, Union
from datetime import datetime
from enum import Enum


class AIProvider(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    LOCAL = "local"


class MessageType(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class ChatContextType(str, Enum):
    GENERAL = "general"
    APP_BUILDING = "app_building"
    COMPONENT_DESIGN = "component_design"
    WORKFLOW_CREATION = "workflow_creation"
    CODE_REVIEW = "code_review"


class AIModelType(str, Enum):
    GPT_4 = "gpt-4"
    GPT_4_TURBO = "gpt-4-turbo-preview"
    GPT_3_5_TURBO = "gpt-3.5-turbo"
    CLAUDE_3_OPUS = "claude-3-opus-20240229"
    CLAUDE_3_SONNET = "claude-3-sonnet-20240229"
    CLAUDE_3_HAIKU = "claude-3-haiku-20240307"


# Chat Message Schemas
class ChatMessageCreate(BaseModel):
    content: str = Field(..., description="Message content")
    message_type: MessageType = Field(MessageType.USER, description="Message type")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Additional metadata")


class ChatMessageResponse(BaseModel):
    id: str
    session_id: str
    role: MessageType
    content: str
    ai_provider: Optional[str] = None
    ai_model: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    tokens_used: Optional[str] = None
    response_time_ms: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class ChatSessionCreate(BaseModel):
    title: str = Field(..., description="Chat session title")
    context: ChatContextType = Field(ChatContextType.GENERAL, description="Session context type")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Session metadata")


class ChatSessionResponse(BaseModel):
    id: str
    title: str
    context: ChatContextType
    user_id: str
    tenant_id: str
    app_id: Optional[str] = None
    model_provider: str
    model_name: str
    message_count: str
    is_active: bool
    metadata: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    messages: Optional[List[ChatMessageResponse]] = None
    
    class Config:
        from_attributes = True


# AI Generation Schemas
class AppGenerationRequest(BaseModel):
    description: str = Field(..., description="Natural language description of the app")
    requirements: Optional[List[str]] = Field(None, description="Specific requirements")
    ai_provider: AIProvider = Field(AIProvider.OPENAI, description="AI provider to use")
    model: str = Field("gpt-4", description="Specific model to use")
    context: Optional[Dict[str, Any]] = Field(None, description="Additional context")


class ComponentGenerationRequest(BaseModel):
    description: str = Field(..., description="Description of the component to generate")
    component_type: Optional[str] = Field(None, description="Preferred component type")
    app_context: Optional[Dict[str, Any]] = Field(None, description="Context from the parent application")
    styling_context: Optional[Dict[str, Any]] = Field(None, description="Styling context and theme")
    parent_component_id: Optional[int] = Field(None, description="Parent component ID")


class AIGenerationResponse(BaseModel):
    success: bool
    generated_content: Dict[str, Any]
    tokens_used: int
    model_used: str
    processing_time: float
    suggestions: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None


# Document Processing Schemas
class DocumentUpload(BaseModel):
    file_path: str = Field(..., description="Path to uploaded document")
    file_type: str = Field(..., description="Type of document (pdf, docx, txt, etc.)")
    processing_instructions: Optional[str] = Field(None, description="How to process the document")
    extract_requirements: bool = Field(True, description="Extract app requirements from document")


class DocumentProcessingResponse(BaseModel):
    success: bool
    extracted_text: str
    requirements: List[str]
    suggested_features: List[str]
    app_structure: Optional[Dict[str, Any]] = None
    processing_metadata: Dict[str, Any]


# AI Configuration Schemas
class AIModelConfig(BaseModel):
    provider: AIProvider
    model_name: str
    temperature: float = Field(0.7, ge=0, le=2, description="Model creativity (0-2)")
    max_tokens: int = Field(2000, ge=1, le=8000, description="Maximum response tokens")
    top_p: float = Field(1.0, ge=0, le=1, description="Nucleus sampling parameter")
    frequency_penalty: float = Field(0.0, ge=-2, le=2, description="Frequency penalty")
    presence_penalty: float = Field(0.0, ge=-2, le=2, description="Presence penalty")


class AIPromptTemplate(BaseModel):
    name: str = Field(..., description="Template name")
    category: str = Field(..., description="Template category (app_generation, component_design, etc.)")
    template: str = Field(..., description="Prompt template with placeholders")
    variables: List[str] = Field(..., description="List of template variables")
    ai_model_config: AIModelConfig = Field(..., description="Recommended model configuration")


# Conversation Context Schemas
class ConversationContext(BaseModel):
    app_id: Optional[int] = None
    current_components: List[Dict[str, Any]] = []
    user_preferences: Dict[str, Any] = {}
    session_history: List[str] = []
    design_decisions: List[Dict[str, Any]] = []


class AIInsight(BaseModel):
    type: str = Field(..., description="Type of insight (suggestion, warning, optimization)")
    content: str = Field(..., description="Insight content")
    confidence: float = Field(..., ge=0, le=1, description="Confidence score")
    actionable: bool = Field(..., description="Whether the insight is actionable")
    related_components: Optional[List[int]] = None


# AI Analysis Schemas
class CodeAnalysisRequest(BaseModel):
    code_content: str = Field(..., description="Code to analyze")
    analysis_type: str = Field("general", description="Type of analysis (security, performance, structure)")
    context: Optional[Dict[str, Any]] = Field(None, description="Additional context")


class CodeAnalysisResponse(BaseModel):
    analysis_results: Dict[str, Any]
    suggestions: List[str]
    issues_found: List[Dict[str, Any]]
    quality_score: float
    insights: List[AIInsight]


# Batch Processing Schemas
class BatchGenerationRequest(BaseModel):
    requests: List[Union[AppGenerationRequest, ComponentGenerationRequest]]
    processing_mode: str = Field("sequential", description="Processing mode (sequential, parallel)")
    max_concurrent: int = Field(3, ge=1, le=10, description="Maximum concurrent requests")


class BatchGenerationResponse(BaseModel):
    results: List[AIGenerationResponse]
    total_tokens_used: int
    total_processing_time: float
    success_count: int
    error_count: int
    errors: List[str] = []