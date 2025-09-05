"""
Advanced AI Service Module
Provides enhanced AI capabilities including context management, document processing,
and intelligent app generation with conversation memory.
"""

import asyncio
import logging
from typing import Dict, Any, List, Optional, AsyncGenerator
from datetime import datetime

from app.services.ai_service import (
    AIServiceFactory, 
    BaseAIService, 
    ConversationMemoryManager,
    DocumentProcessor,
    AIServiceWithContext
)
# from app.services.prompt_service import prompt_manager  # Temporarily disabled
from app.schemas.ai import (
    AIProvider, 
    AIModelConfig, 
    AIGenerationResponse,
    AppGenerationRequest,
    ComponentGenerationRequest,
    DocumentProcessingResponse,
    CodeAnalysisRequest,
    CodeAnalysisResponse,
    AIInsight
)

logger = logging.getLogger(__name__)


class AdvancedAIService:
    """
    Advanced AI service that combines multiple AI capabilities:
    - Contextual conversation management
    - Document processing and analysis
    - App generation with intelligent recommendations
    - Code analysis and review
    - Batch processing capabilities
    """
    
    def __init__(self):
        self.memory_manager = ConversationMemoryManager(max_history=20)
        self.document_processor = DocumentProcessor()
    
    async def create_contextual_service(
        self, 
        provider: AIProvider, 
        model_name: str,
        custom_config: Optional[AIModelConfig] = None
    ) -> AIServiceWithContext:
        """Create an AI service with context management capabilities"""
        try:
            config = custom_config or AIServiceFactory.get_default_config(provider, model_name)
            base_service = AIServiceFactory.create_service(provider, config)
            return AIServiceWithContext(base_service, self.memory_manager)
        except Exception as e:
            logger.error(f"Error creating contextual AI service: {e}")
            raise
    
    async def generate_app_from_description(
        self,
        request: AppGenerationRequest,
        conversation_id: Optional[str] = None
    ) -> AIGenerationResponse:
        """Generate a complete application from natural language description"""
        try:
            # Create AI service
            ai_service = await self.create_contextual_service(
                request.ai_provider, 
                request.model
            )
            
            # Prepare template variables
            template_vars = {
                "prompt": request.description,
                "app_type": "web_app",
                "target_audience": "general users",
                "features": ", ".join(request.requirements) if request.requirements else "standard features"
            }
            
            # Generate prompt using template
            prompt = prompt_manager.render_template("app_generation", template_vars)
            system_prompt = """You are an expert full-stack developer and UX designer. 
            Generate comprehensive, production-ready application specifications with modern design patterns."""
            
            # Generate with context if conversation_id provided
            if conversation_id:
                response = await ai_service.generate_completion_with_context(
                    prompt, conversation_id, system_prompt, request.context
                )
            else:
                response = await ai_service.generate_completion(
                    prompt, system_prompt, request.context
                )
            
            # Enhance response with additional insights
            if response.success:
                response = await self._enhance_app_generation_response(response, ai_service)
            
            return response
            
        except Exception as e:
            logger.error(f"Error generating app from description: {e}")
            return AIGenerationResponse(
                success=False,
                generated_content={"error": str(e)},
                tokens_used=0,
                model_used=request.model,
                processing_time=0
            )
    
    async def generate_component_specification(
        self,
        request: ComponentGenerationRequest,
        conversation_id: Optional[str] = None
    ) -> AIGenerationResponse:
        """Generate detailed component specifications"""
        try:
            # Create AI service with default OpenAI configuration
            ai_service = await self.create_contextual_service(
                AIProvider.OPENAI, 
                "gpt-4"
            )
            
            # Prepare template variables
            template_vars = {
                "description": request.description,
                "component_type": request.component_type or "auto-detect",
                "app_context": str(request.app_context or {}),
                "styling_context": str(request.styling_context or {})
            }
            
            # Generate prompt using template
            prompt = prompt_manager.render_template("component_generation", template_vars)
            system_prompt = """You are a frontend component expert. Generate detailed, 
            accessible, and responsive component specifications following modern design patterns."""
            
            # Generate with context if conversation_id provided
            if conversation_id:
                response = await ai_service.generate_completion_with_context(
                    prompt, conversation_id, system_prompt
                )
            else:
                response = await ai_service.generate_completion(prompt, system_prompt)
            
            return response
            
        except Exception as e:
            logger.error(f"Error generating component specification: {e}")
            return AIGenerationResponse(
                success=False,
                generated_content={"error": str(e)},
                tokens_used=0,
                model_used="gpt-4",
                processing_time=0
            )
    
    async def process_document_for_app_generation(
        self,
        file_path: str,
        file_type: str,
        processing_instructions: Optional[str] = None,
        ai_provider: AIProvider = AIProvider.OPENAI,
        model: str = "gpt-4"
    ) -> DocumentProcessingResponse:
        """Process a document and extract application requirements"""
        try:
            # Extract text from document
            document_content = await self.document_processor.extract_text_from_file(
                file_path, file_type
            )
            
            if document_content.startswith("Error reading file"):
                return DocumentProcessingResponse(
                    success=False,
                    extracted_text="",
                    requirements=[],
                    suggested_features=[],
                    processing_metadata={"error": document_content}
                )
            
            # Create AI service for analysis
            ai_service = await self.create_contextual_service(ai_provider, model)
            
            # Analyze document for requirements
            analysis_result = await self.document_processor.analyze_document_for_requirements(
                document_content, ai_service.base_service, file_type
            )
            
            if analysis_result["success"]:
                analysis_data = analysis_result["analysis"]
                
                # Extract structured data from analysis
                app_requirements = analysis_data.get("app_requirements", {})
                functional_reqs = analysis_data.get("functional_requirements", [])
                suggested_features = analysis_data.get("suggested_features", [])
                
                # Format requirements
                requirements = [req.get("requirement", "") for req in functional_reqs]
                features = [feat.get("name", "") for feat in suggested_features]
                
                return DocumentProcessingResponse(
                    success=True,
                    extracted_text=document_content[:1000] + "..." if len(document_content) > 1000 else document_content,
                    requirements=requirements,
                    suggested_features=features,
                    app_structure=app_requirements,
                    processing_metadata={
                        "tokens_used": analysis_result["tokens_used"],
                        "processing_time": analysis_result["processing_time"],
                        "document_type": file_type,
                        "analysis_complete": True
                    }
                )
            else:
                return DocumentProcessingResponse(
                    success=False,
                    extracted_text=document_content[:500] + "..." if len(document_content) > 500 else document_content,
                    requirements=[],
                    suggested_features=[],
                    processing_metadata={"error": analysis_result["error"]}
                )
                
        except Exception as e:
            logger.error(f"Error processing document: {e}")
            return DocumentProcessingResponse(
                success=False,
                extracted_text="",
                requirements=[],
                suggested_features=[],
                processing_metadata={"error": str(e)}
            )
    
    async def analyze_code(
        self,
        request: CodeAnalysisRequest,
        ai_provider: AIProvider = AIProvider.OPENAI,
        model: str = "gpt-4"
    ) -> CodeAnalysisResponse:
        """Analyze code for quality, security, and best practices"""
        try:
            # Create AI service
            ai_service = await self.create_contextual_service(ai_provider, model)
            
            # Prepare template variables
            template_vars = {
                "code_content": request.code_content,
                "analysis_type": request.analysis_type,
                "context": str(request.context or {})
            }
            
            # Generate prompt using template
            prompt = prompt_manager.render_template("code_review", template_vars)
            system_prompt = """You are a senior software engineer with expertise in code quality, 
            security, and best practices. Provide detailed, actionable feedback."""
            
            response = await ai_service.generate_completion(prompt, system_prompt)
            
            if response.success:
                analysis_data = response.generated_content
                
                # Extract structured analysis data
                overall_quality = analysis_data.get("overall_quality", {})
                issues = analysis_data.get("issues", [])
                suggestions = analysis_data.get("suggestions", [])
                
                # Convert issues to insights
                insights = []
                for issue in issues:
                    insight = AIInsight(
                        type=issue.get("type", "general"),
                        content=issue.get("description", ""),
                        confidence=0.8,  # Default confidence
                        actionable=True
                    )
                    insights.append(insight)
                
                return CodeAnalysisResponse(
                    analysis_results=analysis_data,
                    suggestions=suggestions,
                    issues_found=issues,
                    quality_score=overall_quality.get("score", 0.0),
                    insights=insights
                )
            else:
                return CodeAnalysisResponse(
                    analysis_results={"error": "Analysis failed"},
                    suggestions=[],
                    issues_found=[],
                    quality_score=0.0,
                    insights=[]
                )
                
        except Exception as e:
            logger.error(f"Error analyzing code: {e}")
            return CodeAnalysisResponse(
                analysis_results={"error": str(e)},
                suggestions=[],
                issues_found=[],
                quality_score=0.0,
                insights=[]
            )
    
    async def generate_intelligent_suggestions(
        self,
        context: Dict[str, Any],
        conversation_id: str,
        ai_provider: AIProvider = AIProvider.OPENAI,
        model: str = "gpt-4"
    ) -> List[AIInsight]:
        """Generate intelligent suggestions based on context"""
        try:
            ai_service = await self.create_contextual_service(ai_provider, model)
            
            # Get conversation history for context
            conversation_summary = self.memory_manager.get_conversation_summary(conversation_id)
            
            suggestion_prompt = f"""
Based on the following context and conversation history, provide intelligent suggestions for improving the application:

Context: {context}

Conversation History:
{conversation_summary}

Provide 3-5 actionable suggestions in JSON format:
{{
    "suggestions": [
        {{
            "type": "optimization|feature|security|design",
            "content": "Specific suggestion",
            "confidence": 0.8,
            "actionable": true,
            "priority": "high|medium|low"
        }}
    ]
}}
"""
            
            system_prompt = "You are an AI consultant providing intelligent suggestions for application improvement."
            
            response = await ai_service.generate_completion_with_context(
                suggestion_prompt, conversation_id, system_prompt
            )
            
            if response.success:
                suggestions_data = response.generated_content.get("suggestions", [])
                insights = []
                
                for suggestion in suggestions_data:
                    insight = AIInsight(
                        type=suggestion.get("type", "general"),
                        content=suggestion.get("content", ""),
                        confidence=suggestion.get("confidence", 0.7),
                        actionable=suggestion.get("actionable", True)
                    )
                    insights.append(insight)
                
                return insights
            else:
                return []
                
        except Exception as e:
            logger.error(f"Error generating intelligent suggestions: {e}")
            return []
    
    async def _enhance_app_generation_response(
        self, 
        response: AIGenerationResponse, 
        ai_service: AIServiceWithContext
    ) -> AIGenerationResponse:
        """Enhance app generation response with additional insights"""
        try:
            if not response.success:
                return response
            
            generated_content = response.generated_content
            
            # Add suggestions for improvements
            if isinstance(generated_content, dict) and "components" in generated_content:
                component_count = len(generated_content.get("components", []))
                
                # Generate additional suggestions based on the app structure
                enhancement_suggestions = []
                
                if component_count < 3:
                    enhancement_suggestions.append("Consider adding more components for better user experience")
                
                if "authentication" not in str(generated_content).lower():
                    enhancement_suggestions.append("Consider adding user authentication features")
                
                if "responsive" not in str(generated_content).lower():
                    enhancement_suggestions.append("Ensure responsive design for mobile compatibility")
                
                # Add suggestions to response
                if enhancement_suggestions:
                    response.suggestions = enhancement_suggestions
            
            return response
            
        except Exception as e:
            logger.error(f"Error enhancing app generation response: {e}")
            return response
    
    def clear_conversation_memory(self, conversation_id: str):
        """Clear conversation memory for a specific conversation"""
        self.memory_manager.clear_conversation(conversation_id)
    
    def get_conversation_summary(self, conversation_id: str) -> str:
        """Get a summary of the conversation"""
        return self.memory_manager.get_conversation_summary(conversation_id)


# Global instance for use across the application
advanced_ai_service = AdvancedAIService()