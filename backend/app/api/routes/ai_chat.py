from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID

from app.core.database import get_database
from app.dependencies.auth import get_current_user
from app.schemas.ai import (
    ChatSessionCreate,
    ChatSessionResponse,
    ChatMessageCreate,
    ChatMessageResponse,
    AppGenerationRequest,
    AIGenerationResponse,
    ComponentGenerationRequest,
    DocumentUpload,
    DocumentProcessingResponse,
    CodeAnalysisRequest,
    CodeAnalysisResponse,
    BatchGenerationRequest,
    BatchGenerationResponse
)
from app.schemas.auth import UserResponse
from app.services.chat_service import ChatService
from app.services.ai_service import AIServiceFactory
# from app.services.advanced_ai_service import advanced_ai_service  # Temporarily disabled
# from app.services.ai_monitoring import ai_monitor  # Temporarily disabled
# from app.middlewares.ai_rate_limit import ai_rate_limit, AIRequestValidator  # Temporarily disabled
from app.models.chat import ChatSession, ChatMessage
from app.core.config import settings

router = APIRouter()
chat_service = ChatService()

@router.post("/sessions", response_model=ChatSessionResponse)
async def create_chat_session(
    session_data: ChatSessionCreate,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Create a new AI chat session"""
    try:
        session = await chat_service.create_session(
            db=db,
            user_id=current_user.id,
            tenant_id=current_user.tenant_id,
            title=session_data.title,
            context=session_data.context
        )
        return ChatSessionResponse.from_orm(session)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create chat session: {str(e)}"
        )

@router.get("/sessions", response_model=List[ChatSessionResponse])
async def get_user_chat_sessions(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database),
    skip: int = 0,
    limit: int = 20
):
    """Get user's chat sessions with pagination"""
    try:
        sessions = await chat_service.get_user_sessions(
            db=db,
            user_id=current_user.id,
            skip=skip,
            limit=limit
        )
        return [ChatSessionResponse.from_orm(session) for session in sessions]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve chat sessions: {str(e)}"
        )

@router.get("/sessions/{session_id}", response_model=ChatSessionResponse)
async def get_chat_session(
    session_id: UUID,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Get a specific chat session with messages"""
    try:
        session = await chat_service.get_session_with_messages(
            db=db,
            session_id=session_id,
            user_id=current_user.id
        )
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Chat session not found"
            )
        return ChatSessionResponse.from_orm(session)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve chat session: {str(e)}"
        )

@router.post("/sessions/{session_id}/messages", response_model=ChatMessageResponse)
async def send_message(
    session_id: UUID,
    message_data: ChatMessageCreate,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Send a message in a chat session and get AI response"""
    try:
        # Verify session belongs to user
        session = await chat_service.get_session_with_messages(
            db=db,
            session_id=session_id,
            user_id=current_user.id
        )
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Chat session not found"
            )
        
        # Send message and get AI response
        response_message = await chat_service.send_message(
            db=db,
            session_id=session_id,
            content=message_data.content,
            message_type=message_data.message_type,
            metadata=message_data.metadata
        )
        
        return ChatMessageResponse.from_orm(response_message)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send message: {str(e)}"
        )

@router.post("/generate-app", response_model=AIGenerationResponse)
# @ai_rate_limit("app_generation")  # Temporarily disabled
async def generate_app(
    request: AppGenerationRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Generate an app based on natural language description"""
    try:
        # Validate request
        validation = AIRequestValidator.validate_ai_request(
            request.description,
            request.model
        )
        
        if not validation["valid"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={"errors": validation["errors"]}
            )
        
        # Use sanitized prompt
        request.description = validation["sanitized_prompt"]
        
        # Generate app using advanced AI service
        response = await advanced_ai_service.generate_app_from_description(
            request=request,
            conversation_id=f"user_{current_user.id}_app_gen"
        )
        
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate app: {str(e)}"
        )

@router.delete("/sessions/{session_id}")
async def delete_chat_session(
    session_id: UUID,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Delete a chat session"""
    try:
        success = await chat_service.delete_session(
            db=db,
            session_id=session_id,
            user_id=current_user.id
        )
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Chat session not found"
            )
        return {"message": "Chat session deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete chat session: {str(e)}"
        )

@router.get("/providers")
async def get_ai_providers(
    current_user: UserResponse = Depends(get_current_user)
):
    """Get available AI providers and models"""
    return {
        "providers": [
            {
                "name": "openai",
                "display_name": "OpenAI",
                "models": [
                    {"name": "gpt-4", "display_name": "GPT-4"},
                    {"name": "gpt-4-turbo", "display_name": "GPT-4 Turbo"},
                    {"name": "gpt-3.5-turbo", "display_name": "GPT-3.5 Turbo"}
                ]
            },
            {
                "name": "anthropic",
                "display_name": "Anthropic",
                "models": [
                    {"name": "claude-3-opus-20240229", "display_name": "Claude 3 Opus"},
                    {"name": "claude-3-sonnet-20240229", "display_name": "Claude 3 Sonnet"},
                    {"name": "claude-3-haiku-20240307", "display_name": "Claude 3 Haiku"}
                ]
            },
            {
                "name": "local",
                "display_name": "Local LLM",
                "models": [
                    {"name": "local-model", "display_name": "Local Model"}
                ]
            }
        ]
    }


@router.post("/generate-component", response_model=AIGenerationResponse)
# @ai_rate_limit("component_generation")  # Temporarily disabled
async def generate_component(
    request: ComponentGenerationRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Generate a component specification using AI"""
    try:
        # Validate request
        validation = AIRequestValidator.validate_ai_request(
            request.description,
            "gpt-4"  # Default model for components
        )
        
        if not validation["valid"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={"errors": validation["errors"]}
            )
        
        # Use sanitized prompt
        request.description = validation["sanitized_prompt"]
        
        response = await advanced_ai_service.generate_component_specification(
            request=request,
            conversation_id=f"user_{current_user.id}_component"
        )
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate component: {str(e)}"
        )


@router.post("/process-document", response_model=DocumentProcessingResponse)
async def process_document(
    document: DocumentUpload,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Process a document to extract app requirements"""
    try:
        response = await advanced_ai_service.process_document_for_app_generation(
            file_path=document.file_path,
            file_type=document.file_type,
            processing_instructions=document.processing_instructions
        )
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process document: {str(e)}"
        )


@router.post("/analyze-code", response_model=CodeAnalysisResponse)
# @ai_rate_limit("code_analysis")  # Temporarily disabled
async def analyze_code(
    request: CodeAnalysisRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Analyze code for quality, security, and best practices"""
    try:
        # Validate code content length
        if len(request.code_content) > 50000:  # 50KB limit for code analysis
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Code content exceeds maximum length (50,000 characters)"
            )
        
        response = await advanced_ai_service.analyze_code(request)
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to analyze code: {str(e)}"
        )


@router.post("/batch-generate", response_model=BatchGenerationResponse)
# @ai_rate_limit("batch_generation")  # Temporarily disabled
async def batch_generate(
    request: BatchGenerationRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_database)
):
    """Generate multiple AI responses in batch"""
    try:
        # Validate batch size
        if not AIRequestValidator.validate_batch_size(request.requests, max_batch_size=5):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Batch size exceeds maximum limit (5 requests)"
            )
        
        # Use default provider and model if not specified
        provider = getattr(request, 'ai_provider', 'openai')
        model = getattr(request, 'model', 'gpt-4')
        
        # Convert requests to the expected format
        batch_requests = []
        for req in request.requests:
            if hasattr(req, 'description'):  # App or Component generation
                # Validate each request
                validation = AIRequestValidator.validate_ai_request(
                    req.description,
                    model
                )
                
                if not validation["valid"]:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail={"errors": validation["errors"]}
                    )
                
                batch_requests.append({
                    "prompt": validation["sanitized_prompt"],
                    "context": getattr(req, 'context', None)
                })
        
        response = await AIServiceFactory.generate_batch(
            provider=provider,
            config=AIServiceFactory.get_default_config(provider, model),
            requests=batch_requests,
            max_concurrent=min(request.max_concurrent, 3)  # Limit concurrency
        )
        
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process batch generation: {str(e)}"
        )


@router.get("/conversation/{conversation_id}/summary")
async def get_conversation_summary(
    conversation_id: str,
    current_user: UserResponse = Depends(get_current_user)
):
    """Get a summary of the conversation"""
    try:
        summary = advanced_ai_service.get_conversation_summary(conversation_id)
        return {"summary": summary}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get conversation summary: {str(e)}"
        )


@router.delete("/conversation/{conversation_id}/memory")
async def clear_conversation_memory(
    conversation_id: str,
    current_user: UserResponse = Depends(get_current_user)
):
    """Clear conversation memory"""
    try:
        advanced_ai_service.clear_conversation_memory(conversation_id)
        return {"message": "Conversation memory cleared successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to clear conversation memory: {str(e)}"
        )


@router.get("/usage/user")
async def get_user_usage(
    current_user: UserResponse = Depends(get_current_user),
    days: int = 30
):
    """Get AI usage statistics for the current user"""
    try:
        usage_data = ai_monitor.get_usage_summary(user_id=str(current_user.id))
        return usage_data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get usage data: {str(e)}"
        )


@router.get("/usage/system")
async def get_system_usage(
    current_user: UserResponse = Depends(get_current_user)
):
    """Get system-wide AI usage statistics (admin only)"""
    try:
        # In a real implementation, you'd check for admin permissions here
        usage_data = ai_monitor.get_usage_summary()
        return usage_data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get system usage data: {str(e)}"
        )


@router.get("/rate-limit/status")
async def get_rate_limit_status(
    current_user: UserResponse = Depends(get_current_user)
):
    """Get current rate limit status for the user"""
    try:
        status_data = ai_monitor.get_rate_limit_status(str(current_user.id))
        return status_data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get rate limit status: {str(e)}"
        )


@router.get("/metrics/performance")
async def get_performance_metrics(
    current_user: UserResponse = Depends(get_current_user)
):
    """Get AI service performance metrics"""
    try:
        metrics = ai_monitor.get_performance_metrics()
        return metrics
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get performance metrics: {str(e)}"
        )