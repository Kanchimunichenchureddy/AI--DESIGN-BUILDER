"""
Enhanced AI Agent API Routes
Provides endpoints for intelligent app building and real-time assistance
"""

from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from fastapi.responses import StreamingResponse
from typing import Dict, Any, List, Optional
import json
import uuid
from datetime import datetime

from app.services.enhanced_ai_agent import ai_agent, AgentAction, Platform
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter()


class AIAgentRequest:
    def __init__(
        self,
        command: str,
        context: Dict[str, Any],
        session_id: Optional[str] = None,
        platform: str = "web_react"
    ):
        self.command = command
        self.context = context
        self.session_id = session_id or str(uuid.uuid4())
        self.platform = platform


class ContentEditRequest:
    def __init__(
        self,
        target_element: Dict[str, Any],
        new_content: str,
        context: Dict[str, Any],
        session_id: Optional[str] = None
    ):
        self.target_element = target_element
        self.new_content = new_content
        self.context = context
        self.session_id = session_id or str(uuid.uuid4())


class ComponentGenerationRequest:
    def __init__(
        self,
        component_type: str,
        requirements: Dict[str, Any],
        platform: str = "web_react",
        context: Dict[str, Any] = None,
        session_id: Optional[str] = None
    ):
        self.component_type = component_type
        self.requirements = requirements
        self.platform = platform
        self.context = context or {}
        self.session_id = session_id or str(uuid.uuid4())


class PageGenerationRequest:
    def __init__(
        self,
        page_type: str,
        features: List[str],
        platform: str = "web_react",
        template: Optional[str] = None,
        context: Dict[str, Any] = None,
        session_id: Optional[str] = None
    ):
        self.page_type = page_type
        self.features = features
        self.platform = platform
        self.template = template
        self.context = context or {}
        self.session_id = session_id or str(uuid.uuid4())


@router.post("/agent/command")
async def process_agent_command(
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Process natural language commands through the AI agent
    
    Example commands:
    - "Change dashboard title to AI Control Panel"
    - "Add a new mobile login page with Google Sign-In"
    - "Add a chart for expense tracking on dashboard"
    """
    try:
        command = request_data.get("command", "")
        context = request_data.get("context", {})
        session_id = request_data.get("session_id", str(uuid.uuid4()))
        
        if not command:
            raise HTTPException(status_code=400, detail="Command is required")
        
        # Add user context
        context["user_id"] = current_user.id
        context["tenant_id"] = current_user.tenant_id
        
        result = await ai_agent.process_command(command, context, session_id)
        
        return {
            "success": True,
            "result": result,
            "session_id": session_id,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process command: {str(e)}")


@router.post("/agent/edit-content")
async def edit_content(
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Edit specific content elements dynamically
    """
    try:
        target_element = request_data.get("target_element", {})
        new_content = request_data.get("new_content", "")
        context = request_data.get("context", {})
        session_id = request_data.get("session_id", str(uuid.uuid4()))
        
        # Add user context
        context["user_id"] = current_user.id
        context["tenant_id"] = current_user.tenant_id
        
        analysis = {
            "action": "edit_content",
            "target": target_element,
            "new_content": new_content
        }
        
        result = await ai_agent._execute_action(analysis, context, session_id)
        
        return {
            "success": True,
            "result": result,
            "session_id": session_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to edit content: {str(e)}")


@router.post("/agent/generate-component")
async def generate_component(
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Generate new components based on requirements
    """
    try:
        component_type = request_data.get("component_type", "display")
        requirements = request_data.get("requirements", {})
        platform = request_data.get("platform", "web_react")
        context = request_data.get("context", {})
        session_id = request_data.get("session_id", str(uuid.uuid4()))
        
        # Add user context
        context["user_id"] = current_user.id
        context["tenant_id"] = current_user.tenant_id
        
        analysis = {
            "action": "generate_component",
            "component_type": component_type,
            "requirements": requirements,
            "platform": platform
        }
        
        result = await ai_agent._execute_action(analysis, context, session_id)
        
        return {
            "success": True,
            "result": result,
            "session_id": session_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate component: {str(e)}")


@router.post("/agent/create-page")
async def create_page(
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Create complete pages with multiple components
    """
    try:
        page_type = request_data.get("page_type", "dashboard")
        features = request_data.get("features", [])
        platform = request_data.get("platform", "web_react")
        template = request_data.get("template")
        context = request_data.get("context", {})
        session_id = request_data.get("session_id", str(uuid.uuid4()))
        
        # Add user context
        context["user_id"] = current_user.id
        context["tenant_id"] = current_user.tenant_id
        context["template"] = template
        
        analysis = {
            "action": "create_page",
            "page_type": page_type,
            "features": features,
            "platform": platform
        }
        
        result = await ai_agent._execute_action(analysis, context, session_id)
        
        return {
            "success": True,
            "result": result,
            "session_id": session_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create page: {str(e)}")


@router.post("/agent/suggest-improvements")
async def suggest_improvements(
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Get AI-powered improvement suggestions
    """
    try:
        focus_areas = request_data.get("focus_areas", ["design", "ux", "performance", "seo"])
        current_app = request_data.get("current_app", {})
        context = request_data.get("context", {})
        session_id = request_data.get("session_id", str(uuid.uuid4()))
        
        # Add user context
        context["user_id"] = current_user.id
        context["tenant_id"] = current_user.tenant_id
        context["current_app"] = current_app
        
        analysis = {
            "action": "suggest_improvements",
            "focus_areas": focus_areas
        }
        
        result = await ai_agent._execute_action(analysis, context, session_id)
        
        return {
            "success": True,
            "result": result,
            "session_id": session_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get suggestions: {str(e)}")


@router.post("/agent/export-code")
async def export_code(
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Export app to different platforms (React Native, Flutter, etc.)
    """
    try:
        target_platform = request_data.get("target_platform", "web_react")
        app_config = request_data.get("app_config", {})
        context = request_data.get("context", {})
        session_id = request_data.get("session_id", str(uuid.uuid4()))
        
        # Add user context
        context["user_id"] = current_user.id
        context["tenant_id"] = current_user.tenant_id
        context["app_config"] = app_config
        
        analysis = {
            "action": "export_code",
            "target_platform": target_platform
        }
        
        result = await ai_agent._execute_action(analysis, context, session_id)
        
        return {
            "success": True,
            "result": result,
            "session_id": session_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to export code: {str(e)}")


@router.get("/agent/suggestions/stream")
async def stream_suggestions(
    session_id: str,
    context: str = "{}",
    current_user: User = Depends(get_current_user)
):
    """
    Stream real-time AI suggestions
    """
    try:
        context_data = json.loads(context)
        context_data["user_id"] = current_user.id
        context_data["tenant_id"] = current_user.tenant_id
        
        async def generate_suggestions():
            async for suggestion in ai_agent.get_suggestions_stream(context_data, session_id):
                yield f"data: {json.dumps(suggestion)}\n\n"
        
        return StreamingResponse(
            generate_suggestions(),
            media_type="text/plain",
            headers={"Cache-Control": "no-cache"}
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to stream suggestions: {str(e)}")


@router.post("/agent/auto-optimize")
async def auto_optimize_app(
    request_data: Dict[str, Any],
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user)
):
    """
    Automatically optimize the entire app
    """
    try:
        app_config = request_data.get("app_config", {})
        
        # Add user context
        app_config["user_id"] = current_user.id
        app_config["tenant_id"] = current_user.tenant_id
        
        result = await ai_agent.auto_optimize_app(app_config)
        
        return {
            "success": True,
            "result": result,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to optimize app: {str(e)}")


@router.get("/agent/templates")
async def get_app_templates(
    category: Optional[str] = None,
    platform: str = "web_react",
    current_user: User = Depends(get_current_user)
):
    """
    Get available app templates
    """
    try:
        templates = {
            "dashboard": {
                "name": "Dashboard Template",
                "description": "Complete dashboard with analytics, charts, and user management",
                "features": ["analytics", "charts", "user_management", "notifications"],
                "platforms": ["web_react", "web_nextjs", "mobile_react_native"],
                "preview_url": "/templates/dashboard/preview"
            },
            "ecommerce": {
                "name": "E-commerce Template",
                "description": "Full e-commerce solution with product catalog, cart, and payments",
                "features": ["product_catalog", "shopping_cart", "payments", "user_accounts"],
                "platforms": ["web_react", "web_nextjs", "mobile_react_native", "mobile_flutter"],
                "preview_url": "/templates/ecommerce/preview"
            },
            "expense_tracker": {
                "name": "Expense Tracker Template",
                "description": "Personal finance management with budgets, categories, and reports",
                "features": ["expense_tracking", "budgets", "categories", "reports", "charts"],
                "platforms": ["web_react", "mobile_react_native", "mobile_flutter"],
                "preview_url": "/templates/expense_tracker/preview"
            },
            "social_media": {
                "name": "Social Media Template",
                "description": "Social platform with posts, messaging, and user profiles",
                "features": ["posts", "messaging", "user_profiles", "notifications", "feeds"],
                "platforms": ["web_react", "mobile_react_native"],
                "preview_url": "/templates/social_media/preview"
            },
            "task_management": {
                "name": "Task Management Template",
                "description": "Project management with tasks, teams, and collaboration",
                "features": ["tasks", "projects", "teams", "collaboration", "time_tracking"],
                "platforms": ["web_react", "web_nextjs", "mobile_react_native"],
                "preview_url": "/templates/task_management/preview"
            }
        }
        
        # Filter by category if specified
        if category:
            filtered_templates = {k: v for k, v in templates.items() if category.lower() in k.lower()}
            return {"templates": filtered_templates}
        
        return {"templates": templates}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get templates: {str(e)}")


@router.post("/agent/apply-template")
async def apply_template(
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Apply a template to create a new app
    """
    try:
        template_id = request_data.get("template_id", "")
        customizations = request_data.get("customizations", {})
        platform = request_data.get("platform", "web_react")
        app_name = request_data.get("app_name", f"New App from {template_id}")
        
        context = {
            "user_id": current_user.id,
            "tenant_id": current_user.tenant_id,
            "template_id": template_id,
            "customizations": customizations,
            "platform": platform,
            "app_name": app_name
        }
        
        # Generate app from template using AI agent
        analysis = {
            "action": "create_page",
            "page_type": template_id,
            "features": customizations.get("features", []),
            "platform": platform
        }
        
        result = await ai_agent._execute_action(analysis, context, str(uuid.uuid4()))
        
        return {
            "success": True,
            "app": result,
            "template_id": template_id,
            "app_name": app_name
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to apply template: {str(e)}")