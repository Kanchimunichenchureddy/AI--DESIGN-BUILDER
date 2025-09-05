from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, status
from typing import List, Optional, Dict, Any
import json
import logging
from datetime import datetime

from app.models.chat import ChatSession, ChatMessage, ChatRole
from app.models.user import User
from app.models.application import Application
from app.schemas.ai import (
    ChatSessionCreate, ChatMessageCreate, ChatSessionResponse, ChatMessageResponse,
    AIProvider, AIModelConfig, AppGenerationRequest, ComponentGenerationRequest
)
from app.services.ai_service import AIServiceFactory
# from app.services.prompt_service import prompt_manager  # Temporarily disabled

logger = logging.getLogger(__name__)


class ChatService:
    
    @staticmethod
    async def create_chat_session(
        session_data: ChatSessionCreate,
        user: User,
        db: AsyncSession
    ) -> ChatSession:
        """Create a new chat session"""
        try:
            # Verify app exists if app_id provided
            if session_data.app_id:
                result = await db.execute(
                    select(Application).where(
                        and_(
                            Application.id == session_data.app_id,
                            Application.tenant_id == user.tenant_id
                        )
                    )
                )
                if not result.scalar_one_or_none():
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="Application not found"
                    )
            
            # Create session
            session = ChatSession(
                title=session_data.title or f"Chat {datetime.utcnow().strftime('%Y-%m-%d %H:%M')}",
                user_id=user.id,
                tenant_id=user.tenant_id,
                context_type=session_data.context_type,
                app_id=session_data.app_id,
                model_provider=session_data.model_provider.value,
                model_name=session_data.model_name,
                is_active=True,
                message_count=0
            )
            
            db.add(session)
            await db.commit()
            await db.refresh(session)
            
            logger.info(f"Created chat session {session.id} for user {user.id}")
            
            return session
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error creating chat session: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create chat session"
            )
    
    @staticmethod
    async def send_message(
        session_id: int,
        message_data: ChatMessageCreate,
        user: User,
        db: AsyncSession
    ) -> tuple[ChatMessage, ChatMessage]:
        """Send message and get AI response"""
        try:
            # Get session
            result = await db.execute(
                select(ChatSession).where(
                    and_(
                        ChatSession.id == session_id,
                        ChatSession.user_id == user.id,
                        ChatSession.tenant_id == user.tenant_id
                    )
                )
            )
            session = result.scalar_one_or_none()
            
            if not session:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Chat session not found"
                )
            
            if not session.is_active:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Chat session is inactive"
                )
            
            # Create user message
            user_message = ChatMessage(
                session_id=session_id,
                role=message_data.role.value,
                content=message_data.content,
                attachments=message_data.attachments,
                is_processed=True
            )
            
            db.add(user_message)
            await db.flush()
            
            # Generate AI response
            ai_response = await ChatService._generate_ai_response(
                session, message_data.content, user, db
            )
            
            # Create AI message
            ai_message = ChatMessage(
                session_id=session_id,
                role=ChatRole.ASSISTANT.value,
                content=ai_response["content"],
                metadata=ai_response.get("metadata"),
                tokens_used=ai_response.get("tokens_used"),
                is_processed=True
            )
            
            db.add(ai_message)
            
            # Update session
            session.message_count += 2
            session.updated_at = datetime.utcnow()
            
            await db.commit()
            await db.refresh(user_message)
            await db.refresh(ai_message)
            
            return user_message, ai_message
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error sending message: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to send message"
            )
    
    @staticmethod
    async def _generate_ai_response(
        session: ChatSession,
        user_message: str,
        user: User,
        db: AsyncSession
    ) -> Dict[str, Any]:
        """Generate AI response based on context"""
        try:
            # Create AI service
            config = AIServiceFactory.get_default_config(
                AIProvider(session.model_provider),
                session.model_name
            )
            ai_service = AIServiceFactory.create_service(
                AIProvider(session.model_provider),
                config
            )
            
            # Determine response type based on context
            if session.context_type == "app_building":
                return await ChatService._handle_app_building_context(
                    session, user_message, ai_service, user, db
                )
            elif session.context_type == "component_design":
                return await ChatService._handle_component_context(
                    session, user_message, ai_service, user, db
                )
            else:
                return await ChatService._handle_general_context(
                    session, user_message, ai_service
                )
                
        except Exception as e:
            logger.error(f"Error generating AI response: {e}")
            return {
                "content": "I apologize, but I encountered an error while processing your request. Please try again.",
                "metadata": {"error": str(e)},
                "tokens_used": 0
            }
    
    @staticmethod
    async def _handle_app_building_context(
        session: ChatSession,
        user_message: str,
        ai_service,
        user: User,
        db: AsyncSession
    ) -> Dict[str, Any]:
        """Handle app building context"""
        try:
            # Check if this looks like an app generation request
            app_keywords = ["create app", "build app", "generate app", "make app", "app for"]
            
            if any(keyword in user_message.lower() for keyword in app_keywords):
                # Use app generation template
                template_vars = {
                    "prompt": user_message,
                    "app_type": "web_app",
                    "target_audience": "general users",
                    "features": "standard features"
                }
                
                prompt = prompt_manager.render_template("app_generation", template_vars)
                system_prompt = "You are an expert app developer. Generate comprehensive app specifications in JSON format."
                
                response = await ai_service.generate_completion(prompt, system_prompt)
                
                if response.success:
                    # Try to extract structured app data
                    generated_content = response.generated_content
                    
                    # If this generated a complete app, we could save it
                    if isinstance(generated_content, dict) and "components" in generated_content:
                        return {
                            "content": f"I've generated a complete app specification for you! Here's what I created:\n\n**App Name:** {generated_content.get('app_name', 'Untitled App')}\n\n**Description:** {generated_content.get('description', 'No description')}\n\n**Components:** {len(generated_content.get('components', []))} components generated\n\nWould you like me to create this app in your workspace?",
                            "metadata": {
                                "type": "app_generation",
                                "generated_app": generated_content,
                                "can_create": True
                            },
                            "tokens_used": response.tokens_used
                        }
                    else:
                        return {
                            "content": response.generated_content.get("content", "Generated app specification"),
                            "metadata": {"type": "app_generation"},
                            "tokens_used": response.tokens_used
                        }
                else:
                    return {
                        "content": "I encountered an issue generating the app. Could you provide more details about what you'd like to build?",
                        "metadata": {"type": "error"},
                        "tokens_used": 0
                    }
            else:
                # General app building conversation
                system_prompt = """You are an expert app developer helping users build applications. 
                You can help with:
                - Planning app architecture
                - Suggesting features and components
                - Providing development guidance
                - UI/UX recommendations
                
                Be helpful, specific, and ask clarifying questions when needed."""
                
                response = await ai_service.generate_completion(user_message, system_prompt)
                
                return {
                    "content": response.generated_content.get("content", "I'm here to help you build your app!"),
                    "metadata": {"type": "general_guidance"},
                    "tokens_used": response.tokens_used if response.success else 0
                }
                
        except Exception as e:
            logger.error(f"Error in app building context: {e}")
            return {
                "content": "I'm having trouble processing your app building request. Could you rephrase what you'd like to create?",
                "metadata": {"type": "error"},
                "tokens_used": 0
            }
    
    @staticmethod
    async def _handle_component_context(
        session: ChatSession,
        user_message: str,
        ai_service,
        user: User,
        db: AsyncSession
    ) -> Dict[str, Any]:
        """Handle component design context"""
        try:
            # Use component generation template
            template_vars = {
                "description": user_message,
                "component_type": "auto-detect",
                "app_context": "{}",
                "styling_context": "{}"
            }
            
            # Get app context if available
            if session.app_id:
                result = await db.execute(
                    select(Application).where(Application.id == session.app_id)
                )
                app = result.scalar_one_or_none()
                if app:
                    template_vars["app_context"] = json.dumps(app.theme or {})
            
            prompt = prompt_manager.render_template("component_generation", template_vars)
            system_prompt = "You are a frontend component expert. Generate detailed component specifications in JSON format."
            
            response = await ai_service.generate_completion(prompt, system_prompt)
            
            if response.success:
                generated_content = response.generated_content
                
                if isinstance(generated_content, dict) and "type" in generated_content:
                    return {
                        "content": f"I've designed a {generated_content.get('type', 'component')} component for you!\n\n**Name:** {generated_content.get('name', 'Untitled Component')}\n\n**Description:** {generated_content.get('description', 'No description')}\n\nWould you like me to add this component to your app?",
                        "metadata": {
                            "type": "component_generation",
                            "generated_component": generated_content,
                            "can_create": True
                        },
                        "tokens_used": response.tokens_used
                    }
                else:
                    return {
                        "content": response.generated_content.get("content", "Generated component specification"),
                        "metadata": {"type": "component_generation"},
                        "tokens_used": response.tokens_used
                    }
            else:
                return {
                    "content": "I had trouble generating that component. Could you describe what you need in more detail?",
                    "metadata": {"type": "error"},
                    "tokens_used": 0
                }
                
        except Exception as e:
            logger.error(f"Error in component context: {e}")
            return {
                "content": "I'm having trouble with the component design. Could you provide more details?",
                "metadata": {"type": "error"},
                "tokens_used": 0
            }
    
    @staticmethod
    async def _handle_general_context(
        session: ChatSession,
        user_message: str,
        ai_service
    ) -> Dict[str, Any]:
        """Handle general conversation context"""
        try:
            system_prompt = """You are AppForge AI, an intelligent assistant for building web applications.
            
            I can help you with:
            - Building web applications from natural language descriptions
            - Designing UI components and layouts
            - Providing development guidance and best practices
            - Analyzing and reviewing code
            - Planning app architecture and features
            
            I'm knowledgeable about modern web technologies, UI/UX design principles, and software development best practices.
            """
            
            response = await ai_service.generate_completion(user_message, system_prompt)
            
            return {
                "content": response.generated_content.get("content", "Hello! I'm here to help you build amazing applications."),
                "metadata": {"type": "general"},
                "tokens_used": response.tokens_used if response.success else 0
            }
            
        except Exception as e:
            logger.error(f"Error in general context: {e}")
            return {
                "content": "Hello! I'm AppForge AI. I can help you build applications, design components, and provide development guidance. What would you like to create?",
                "metadata": {"type": "general"},
                "tokens_used": 0
            }
    
    @staticmethod
    async def get_chat_sessions(
        user: User,
        db: AsyncSession,
        skip: int = 0,
        limit: int = 50
    ) -> List[ChatSession]:
        """Get chat sessions for user"""
        try:
            result = await db.execute(
                select(ChatSession)
                .where(
                    and_(
                        ChatSession.user_id == user.id,
                        ChatSession.tenant_id == user.tenant_id
                    )
                )
                .order_by(desc(ChatSession.updated_at))
                .offset(skip)
                .limit(limit)
            )
            
            return result.scalars().all()
            
        except Exception as e:
            logger.error(f"Error getting chat sessions: {e}")
            return []
    
    @staticmethod
    async def get_chat_messages(
        session_id: int,
        user: User,
        db: AsyncSession,
        skip: int = 0,
        limit: int = 100
    ) -> List[ChatMessage]:
        """Get messages for a chat session"""
        try:
            # Verify session ownership
            result = await db.execute(
                select(ChatSession).where(
                    and_(
                        ChatSession.id == session_id,
                        ChatSession.user_id == user.id,
                        ChatSession.tenant_id == user.tenant_id
                    )
                )
            )
            
            if not result.scalar_one_or_none():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Chat session not found"
                )
            
            # Get messages
            result = await db.execute(
                select(ChatMessage)
                .where(ChatMessage.session_id == session_id)
                .order_by(ChatMessage.created_at)
                .offset(skip)
                .limit(limit)
            )
            
            return result.scalars().all()
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error getting chat messages: {e}")
            return []