"""
Enhanced AI Agent Service for AppForge
Provides intelligent app building capabilities with real-time assistance
"""

import json
import asyncio
import logging
from typing import Dict, List, Any, Optional, Union, AsyncGenerator
from datetime import datetime
from enum import Enum

from app.services.ai_service import BaseAIService, OpenAIService, LocalLLMService
from app.core.config import settings
from app.schemas.ai import AIModelConfig, AIGenerationResponse

logger = logging.getLogger(__name__)


class AgentAction(Enum):
    """Types of actions the AI agent can perform"""
    EDIT_CONTENT = "edit_content"
    GENERATE_COMPONENT = "generate_component"
    CREATE_PAGE = "create_page"
    SUGGEST_IMPROVEMENTS = "suggest_improvements"
    EXPORT_CODE = "export_code"
    ANALYZE_DESIGN = "analyze_design"
    AUTO_OPTIMIZE = "auto_optimize"


class ComponentType(Enum):
    """Supported component types"""
    LAYOUT = "layout"
    FORM = "form"
    DISPLAY = "display"
    NAVIGATION = "navigation"
    MEDIA = "media"
    CHART = "chart"
    ADVANCED = "advanced"


class Platform(Enum):
    """Target platforms for export"""
    WEB_REACT = "web_react"
    WEB_NEXTJS = "web_nextjs"
    MOBILE_REACT_NATIVE = "mobile_react_native"
    MOBILE_FLUTTER = "mobile_flutter"
    BACKEND_FASTAPI = "backend_fastapi"
    BACKEND_NODEJS = "backend_nodejs"


class EnhancedAIAgent:
    """
    Enhanced AI Agent for intelligent app building and management
    """
    
    def __init__(self):
        self.ai_service = self._initialize_ai_service()
        self.context_memory = {}
        self.active_sessions = {}
        
    def _initialize_ai_service(self) -> BaseAIService:
        """Initialize the appropriate AI service based on configuration"""
        config = AIModelConfig(
            provider="openai",
            model_name="gpt-4-turbo-preview",
            temperature=0.7,
            max_tokens=4000
        )
        return OpenAIService(config)
    
    async def process_command(
        self, 
        command: str, 
        context: Dict[str, Any],
        session_id: str
    ) -> Dict[str, Any]:
        """
        Process natural language commands and execute appropriate actions
        
        Examples:
        - "Change dashboard title to AI Control Panel"
        - "Add a new mobile login page with Google Sign-In"
        - "Add a chart for expense tracking on dashboard"
        """
        
        # Store session context
        self.active_sessions[session_id] = {
            "last_command": command,
            "context": context,
            "timestamp": datetime.now()
        }
        
        # Analyze command to determine action type
        action_analysis = await self._analyze_command(command, context)
        
        # Execute the appropriate action
        result = await self._execute_action(action_analysis, context, session_id)
        
        return result
    
    async def _analyze_command(self, command: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze command to determine what action to take"""
        
        system_prompt = """You are an expert AI agent for app building. Analyze the user command and determine:
        1. Action type (edit_content, generate_component, create_page, suggest_improvements, etc.)
        2. Target elements (what needs to be modified/created)
        3. Specific requirements and parameters
        4. Platform considerations (web, mobile, backend)
        
        Return a structured JSON response with the analysis."""
        
        user_prompt = f"""
        Command: "{command}"
        Current Context: {json.dumps(context, indent=2)}
        
        Analyze this command and provide a structured response.
        """
        
        response = await self.ai_service.generate_completion(
            prompt=user_prompt,
            system_prompt=system_prompt
        )
        
        try:
            return json.loads(response.generated_content.get("content", "{}"))
        except:
            return {"action": "unknown", "error": "Could not parse command"}
    
    async def _execute_action(
        self, 
        action_analysis: Dict[str, Any], 
        context: Dict[str, Any],
        session_id: str
    ) -> Dict[str, Any]:
        """Execute the determined action"""
        
        action_type = action_analysis.get("action")
        
        if action_type == "edit_content":
            return await self._edit_content(action_analysis, context)
        elif action_type == "generate_component":
            return await self._generate_component(action_analysis, context)
        elif action_type == "create_page":
            return await self._create_page(action_analysis, context)
        elif action_type == "suggest_improvements":
            return await self._suggest_improvements(action_analysis, context)
        elif action_type == "export_code":
            return await self._export_code(action_analysis, context)
        else:
            return {"error": f"Unknown action type: {action_type}"}
    
    async def _edit_content(self, analysis: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """Handle content editing commands"""
        
        target = analysis.get("target", {})
        new_content = analysis.get("new_content", "")
        element_type = target.get("type", "text")
        
        # Generate the content update
        system_prompt = """You are an expert content editor. Generate the exact content changes needed based on the user's request. 
        Provide clean, production-ready content that maintains consistency with the existing design."""
        
        user_prompt = f"""
        Target Element: {target}
        New Content Request: {new_content}
        Current Context: {context}
        
        Generate the exact content and any necessary styling/properties changes.
        Return as structured JSON with 'content', 'properties', and 'styling' fields.
        """
        
        response = await self.ai_service.generate_completion(
            prompt=user_prompt,
            system_prompt=system_prompt
        )
        
        return {
            "action": "edit_content",
            "success": True,
            "changes": response.generated_content,
            "target": target
        }
    
    async def _generate_component(self, analysis: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """Generate new components based on requirements"""
        
        component_type = analysis.get("component_type", "display")
        requirements = analysis.get("requirements", {})
        platform = analysis.get("platform", "web_react")
        
        system_prompt = """You are an expert React component developer. Generate complete, production-ready components 
        based on the requirements. Include:
        1. Complete React component code with TypeScript
        2. Tailwind CSS styling
        3. Props interface
        4. Default props
        5. Any necessary hooks or state management
        6. Accessibility features
        7. Mobile responsiveness
        
        Generate clean, modular, reusable components following best practices."""
        
        user_prompt = f"""
        Component Type: {component_type}
        Requirements: {json.dumps(requirements, indent=2)}
        Platform: {platform}
        Context: {json.dumps(context, indent=2)}
        
        Generate a complete component with all necessary code and configurations.
        """
        
        response = await self.ai_service.generate_completion(
            prompt=user_prompt,
            system_prompt=system_prompt
        )
        
        return {
            "action": "generate_component",
            "success": True,
            "component": response.generated_content,
            "type": component_type,
            "platform": platform
        }
    
    async def _create_page(self, analysis: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """Create complete pages with multiple components"""
        
        page_type = analysis.get("page_type", "dashboard")
        features = analysis.get("features", [])
        platform = analysis.get("platform", "web_react")
        
        system_prompt = """You are an expert full-stack developer. Create complete, production-ready pages including:
        1. Main page component with routing
        2. All necessary child components
        3. State management integration
        4. API integration points
        5. Responsive design
        6. Loading states and error handling
        7. SEO optimization
        8. Backend API endpoints if needed
        
        Generate modular, scalable code following industry best practices."""
        
        user_prompt = f"""
        Page Type: {page_type}
        Required Features: {json.dumps(features, indent=2)}
        Platform: {platform}
        Context: {json.dumps(context, indent=2)}
        
        Create a complete page with all components and necessary backend integration.
        """
        
        response = await self.ai_service.generate_completion(
            prompt=user_prompt,
            system_prompt=system_prompt
        )
        
        return {
            "action": "create_page",
            "success": True,
            "page": response.generated_content,
            "type": page_type,
            "platform": platform
        }
    
    async def _suggest_improvements(self, analysis: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze current state and suggest improvements"""
        
        focus_areas = analysis.get("focus_areas", ["design", "ux", "performance", "seo"])
        current_app = context.get("current_app", {})
        
        system_prompt = """You are an expert UX/UI designer and performance consultant. Analyze the current app state and provide:
        1. Design improvements for better visual appeal
        2. UX enhancements for better user experience
        3. Performance optimizations
        4. SEO improvements
        5. Accessibility enhancements
        6. Mobile responsiveness improvements
        7. Code quality suggestions
        
        Provide specific, actionable recommendations with implementation details."""
        
        user_prompt = f"""
        Current App State: {json.dumps(current_app, indent=2)}
        Focus Areas: {focus_areas}
        Context: {json.dumps(context, indent=2)}
        
        Analyze and provide detailed improvement suggestions.
        """
        
        response = await self.ai_service.generate_completion(
            prompt=user_prompt,
            system_prompt=system_prompt
        )
        
        return {
            "action": "suggest_improvements",
            "success": True,
            "suggestions": response.generated_content,
            "focus_areas": focus_areas
        }
    
    async def _export_code(self, analysis: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """Export app to different platforms"""
        
        target_platform = analysis.get("target_platform", "web_react")
        app_config = context.get("app_config", {})
        
        system_prompt = """You are an expert in cross-platform development. Convert the app configuration to the target platform:
        
        For React Native: Convert React components to React Native equivalents
        For Flutter: Generate Flutter widgets and Dart code
        For Node.js backend: Create Express.js or Fastify routes
        For FastAPI backend: Generate Python FastAPI endpoints
        
        Ensure feature parity and platform-specific optimizations."""
        
        user_prompt = f"""
        Target Platform: {target_platform}
        App Configuration: {json.dumps(app_config, indent=2)}
        Context: {json.dumps(context, indent=2)}
        
        Convert and export the complete app for the target platform.
        """
        
        response = await self.ai_service.generate_completion(
            prompt=user_prompt,
            system_prompt=system_prompt
        )
        
        return {
            "action": "export_code",
            "success": True,
            "exported_code": response.generated_content,
            "platform": target_platform
        }
    
    async def get_suggestions_stream(
        self, 
        context: Dict[str, Any],
        session_id: str
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """Stream real-time suggestions based on current context"""
        
        system_prompt = """You are a proactive AI assistant. Based on the current app context, 
        continuously provide helpful suggestions for improvements, new features, or optimizations.
        Generate suggestions in real-time as the user builds their app."""
        
        user_prompt = f"""
        Current Context: {json.dumps(context, indent=2)}
        Session ID: {session_id}
        
        Provide real-time suggestions for app improvement.
        """
        
        async for suggestion in self.ai_service.generate_stream(user_prompt, system_prompt):
            try:
                suggestion_data = json.loads(suggestion)
                yield suggestion_data
            except:
                yield {"type": "suggestion", "content": suggestion}
    
    async def auto_optimize_app(self, app_config: Dict[str, Any]) -> Dict[str, Any]:
        """Automatically optimize the entire app"""
        
        system_prompt = """You are an expert app optimizer. Analyze the entire app and automatically apply optimizations for:
        1. Performance improvements
        2. Code quality enhancements
        3. SEO optimizations
        4. Accessibility improvements
        5. Security enhancements
        6. Mobile responsiveness
        
        Return the optimized app configuration with detailed change logs."""
        
        user_prompt = f"""
        App Configuration: {json.dumps(app_config, indent=2)}
        
        Automatically optimize the entire app and return the improved version.
        """
        
        response = await self.ai_service.generate_completion(
            prompt=user_prompt,
            system_prompt=system_prompt
        )
        
        return {
            "action": "auto_optimize",
            "success": True,
            "optimized_app": response.generated_content,
            "changes": response.metadata
        }


# Global agent instance
ai_agent = EnhancedAIAgent()