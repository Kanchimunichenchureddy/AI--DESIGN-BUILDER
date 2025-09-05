"""
Cross-Platform Export API Routes
Provides endpoints for exporting apps to different platforms
"""

from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from fastapi.responses import StreamingResponse
from typing import Dict, Any, List, Optional
import json
import zipfile
import io
from datetime import datetime

from app.services.cross_platform_export import (
    cross_platform_export_service, 
    Platform, 
    ExportConfig, 
    ExportResult
)
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter()


class ExportRequest:
    def __init__(
        self,
        app_data: Dict[str, Any],
        target_platform: str,
        config: Dict[str, Any] = None
    ):
        self.app_data = app_data
        self.target_platform = target_platform
        self.config = config or {}


@router.get("/export/platforms")
async def get_supported_platforms(
    current_user: User = Depends(get_current_user)
):
    """
    Get list of supported export platforms
    """
    try:
        platforms = await cross_platform_export_service.get_supported_platforms()
        
        platform_info = {
            Platform.MOBILE_REACT_NATIVE: {
                "name": "React Native",
                "description": "Cross-platform mobile app for iOS and Android",
                "icon": "📱",
                "features": ["iOS", "Android", "Hot Reload", "Native Performance"],
                "requirements": ["Node.js", "React Native CLI", "Android Studio/Xcode"],
                "estimated_time": "2-3 minutes"
            },
            Platform.MOBILE_FLUTTER: {
                "name": "Flutter",
                "description": "Google's UI toolkit for mobile, web, and desktop",
                "icon": "🦋", 
                "features": ["iOS", "Android", "Web", "Desktop", "Hot Reload"],
                "requirements": ["Flutter SDK", "Android Studio/Xcode"],
                "estimated_time": "3-4 minutes"
            },
            Platform.WEB_NEXTJS: {
                "name": "Next.js",
                "description": "React framework for production web applications",
                "icon": "⚡",
                "features": ["SSR", "Static Generation", "API Routes", "SEO Optimized"],
                "requirements": ["Node.js", "npm/yarn"],
                "estimated_time": "1-2 minutes"
            },
            Platform.BACKEND_FASTAPI: {
                "name": "FastAPI",
                "description": "Modern Python web framework for building APIs",
                "icon": "🚀",
                "features": ["Auto Documentation", "Type Hints", "Async Support"],
                "requirements": ["Python 3.7+", "pip"],
                "estimated_time": "1-2 minutes"
            },
            Platform.BACKEND_NODEJS: {
                "name": "Node.js/Express",
                "description": "JavaScript runtime for server-side applications",
                "icon": "🟢",
                "features": ["Express.js", "REST APIs", "Middleware Support"],
                "requirements": ["Node.js", "npm/yarn"],
                "estimated_time": "1-2 minutes"
            }
        }
        
        supported_platforms = []
        for platform in platforms:
            if platform in platform_info:
                info = platform_info[platform]
                supported_platforms.append({
                    "id": platform.value,
                    "name": info["name"],
                    "description": info["description"],
                    "icon": info["icon"],
                    "features": info["features"],
                    "requirements": info["requirements"],
                    "estimated_time": info["estimated_time"],
                    "supported": True
                })
        
        # Add coming soon platforms
        coming_soon = [
            {
                "id": "web_vue",
                "name": "Vue.js",
                "description": "Progressive JavaScript framework",
                "icon": "💚",
                "features": ["Reactive", "Component-based", "Vue CLI"],
                "requirements": ["Node.js", "Vue CLI"],
                "estimated_time": "Coming Soon",
                "supported": False
            },
            {
                "id": "web_angular",
                "name": "Angular",
                "description": "Platform for building web applications",
                "icon": "🅰️",
                "features": ["TypeScript", "CLI", "PWA Support"],
                "requirements": ["Node.js", "Angular CLI"],
                "estimated_time": "Coming Soon",
                "supported": False
            }
        ]
        
        return {
            "supported_platforms": supported_platforms,
            "coming_soon": coming_soon,
            "total_platforms": len(supported_platforms) + len(coming_soon)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get platforms: {str(e)}")


@router.post("/export/validate")
async def validate_app_data(
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Validate app data before export
    """
    try:
        app_data = request_data.get("app_data", {})
        
        errors = await cross_platform_export_service.validate_app_data(app_data)
        
        return {
            "valid": len(errors) == 0,
            "errors": errors,
            "warnings": [],
            "component_count": len(app_data.get("components", [])),
            "estimated_export_time": "1-5 minutes depending on platform"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Validation failed: {str(e)}")


@router.post("/export/{platform}")
async def export_to_platform(
    platform: str,
    request_data: Dict[str, Any],
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user)
):
    """
    Export app to specific platform
    """
    try:
        # Validate platform
        try:
            target_platform = Platform(platform)
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Unsupported platform: {platform}")
        
        app_data = request_data.get("app_data", {})
        export_config_data = request_data.get("config", {})
        
        # Validate app data
        validation_errors = await cross_platform_export_service.validate_app_data(app_data)
        if validation_errors:
            raise HTTPException(status_code=400, detail=f"Invalid app data: {', '.join(validation_errors)}")
        
        # Create export config
        export_config = ExportConfig(
            platform=target_platform,
            include_dependencies=export_config_data.get("include_dependencies", True),
            include_styles=export_config_data.get("include_styles", True),
            include_navigation=export_config_data.get("include_navigation", True),
            include_state_management=export_config_data.get("include_state_management", True),
            typescript=export_config_data.get("typescript", True),
            package_manager=export_config_data.get("package_manager", "npm")
        )
        
        # Add user context to app data
        app_data["user_id"] = current_user.id
        app_data["tenant_id"] = current_user.tenant_id
        app_data["export_timestamp"] = datetime.now().isoformat()
        
        # Perform export
        result = await cross_platform_export_service.export_app(
            app_data, 
            target_platform, 
            export_config
        )
        
        if not result.success:
            raise HTTPException(status_code=500, detail=f"Export failed: {', '.join(result.errors or [])}")
        
        return {
            "success": True,
            "platform": result.platform.value,
            "export_id": f"export_{current_user.id}_{int(datetime.now().timestamp())}",
            "files_count": len(result.files),
            "dependencies_count": len(result.dependencies),
            "ready_for_download": True,
            "result": {
                "files": result.files,
                "dependencies": result.dependencies,
                "dev_dependencies": result.dev_dependencies,
                "scripts": result.scripts,
                "configuration_files": result.configuration_files,
                "instructions": result.instructions
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")


@router.post("/export/{platform}/download")
async def download_export(
    platform: str,
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Download exported app as ZIP file
    """
    try:
        # Validate platform
        try:
            target_platform = Platform(platform)
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Unsupported platform: {platform}")
        
        app_data = request_data.get("app_data", {})
        export_config_data = request_data.get("config", {})
        
        # Create export config
        export_config = ExportConfig(
            platform=target_platform,
            include_dependencies=export_config_data.get("include_dependencies", True),
            include_styles=export_config_data.get("include_styles", True),
            include_navigation=export_config_data.get("include_navigation", True),
            include_state_management=export_config_data.get("include_state_management", True),
            typescript=export_config_data.get("typescript", True)
        )
        
        # Perform export
        result = await cross_platform_export_service.export_app(
            app_data, 
            target_platform, 
            export_config
        )
        
        if not result.success:
            raise HTTPException(status_code=500, detail=f"Export failed: {', '.join(result.errors or [])}")
        
        # Create ZIP file in memory
        zip_buffer = io.BytesIO()
        
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            # Add source files
            for filename, content in result.files.items():
                zip_file.writestr(filename, content)
            
            # Add configuration files
            for filename, content in result.configuration_files.items():
                zip_file.writestr(filename, content)
            
            # Add README with instructions
            zip_file.writestr("README.md", result.instructions)
            
            # Add package info
            package_info = {
                "platform": result.platform.value,
                "export_date": datetime.now().isoformat(),
                "user_id": current_user.id,
                "dependencies": result.dependencies,
                "dev_dependencies": result.dev_dependencies,
                "scripts": result.scripts
            }
            zip_file.writestr("export_info.json", json.dumps(package_info, indent=2))
        
        zip_buffer.seek(0)
        
        # Generate filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"app_export_{platform}_{timestamp}.zip"
        
        return StreamingResponse(
            io.BytesIO(zip_buffer.read()),
            media_type="application/zip",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Download failed: {str(e)}")


@router.post("/export/batch")
async def batch_export(
    request_data: Dict[str, Any],
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user)
):
    """
    Export app to multiple platforms
    """
    try:
        app_data = request_data.get("app_data", {})
        platforms = request_data.get("platforms", [])
        export_config_data = request_data.get("config", {})
        
        if not platforms:
            raise HTTPException(status_code=400, detail="No platforms specified")
        
        # Validate platforms
        target_platforms = []
        for platform_str in platforms:
            try:
                target_platforms.append(Platform(platform_str))
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Unsupported platform: {platform_str}")
        
        # Validate app data
        validation_errors = await cross_platform_export_service.validate_app_data(app_data)
        if validation_errors:
            raise HTTPException(status_code=400, detail=f"Invalid app data: {', '.join(validation_errors)}")
        
        batch_results = []
        
        for target_platform in target_platforms:
            try:
                export_config = ExportConfig(
                    platform=target_platform,
                    include_dependencies=export_config_data.get("include_dependencies", True),
                    include_styles=export_config_data.get("include_styles", True),
                    include_navigation=export_config_data.get("include_navigation", True),
                    include_state_management=export_config_data.get("include_state_management", True),
                    typescript=export_config_data.get("typescript", True)
                )
                
                result = await cross_platform_export_service.export_app(
                    app_data, 
                    target_platform, 
                    export_config
                )
                
                batch_results.append({
                    "platform": target_platform.value,
                    "success": result.success,
                    "files_count": len(result.files) if result.success else 0,
                    "errors": result.errors if not result.success else []
                })
                
            except Exception as e:
                batch_results.append({
                    "platform": target_platform.value,
                    "success": False,
                    "files_count": 0,
                    "errors": [str(e)]
                })
        
        successful_exports = sum(1 for r in batch_results if r["success"])
        
        return {
            "success": successful_exports > 0,
            "total_platforms": len(target_platforms),
            "successful_exports": successful_exports,
            "failed_exports": len(target_platforms) - successful_exports,
            "results": batch_results,
            "batch_id": f"batch_{current_user.id}_{int(datetime.now().timestamp())}"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch export failed: {str(e)}")


@router.get("/export/templates/{platform}")
async def get_platform_templates(
    platform: str,
    current_user: User = Depends(get_current_user)
):
    """
    Get platform-specific templates and examples
    """
    try:
        templates = {
            "mobile_react_native": [
                {
                    "id": "basic_app",
                    "name": "Basic App",
                    "description": "Simple navigation with screens",
                    "preview": "Basic app structure with navigation"
                },
                {
                    "id": "tab_navigation",
                    "name": "Tab Navigation",
                    "description": "Bottom tab navigation app",
                    "preview": "App with bottom tabs"
                },
                {
                    "id": "drawer_navigation",
                    "name": "Drawer Navigation", 
                    "description": "Side drawer navigation app",
                    "preview": "App with side drawer menu"
                }
            ],
            "mobile_flutter": [
                {
                    "id": "material_app",
                    "name": "Material Design App",
                    "description": "App following Material Design guidelines",
                    "preview": "Material themed app"
                },
                {
                    "id": "cupertino_app",
                    "name": "Cupertino App",
                    "description": "iOS style app with Cupertino widgets",
                    "preview": "iOS styled app"
                }
            ],
            "web_nextjs": [
                {
                    "id": "landing_page",
                    "name": "Landing Page",
                    "description": "Marketing website with SEO",
                    "preview": "Static landing page"
                },
                {
                    "id": "dashboard_app",
                    "name": "Dashboard App",
                    "description": "Admin dashboard with authentication",
                    "preview": "Dashboard with charts and tables"
                }
            ]
        }
        
        platform_templates = templates.get(platform, [])
        
        return {
            "platform": platform,
            "templates": platform_templates,
            "count": len(platform_templates)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get templates: {str(e)}")


@router.post("/export/{platform}/preview")
async def preview_export(
    platform: str,
    request_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Preview what the export will look like without generating files
    """
    try:
        # Validate platform
        try:
            target_platform = Platform(platform)
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Unsupported platform: {platform}")
        
        app_data = request_data.get("app_data", {})
        
        # Get component count and types
        components = app_data.get("components", [])
        component_types = {}
        for component in components:
            comp_type = component.get("type", "Unknown")
            component_types[comp_type] = component_types.get(comp_type, 0) + 1
        
        # Generate preview structure based on platform
        preview = {
            "platform": target_platform.value,
            "estimated_files": 0,
            "file_structure": {},
            "components_breakdown": component_types,
            "features": [],
            "estimated_size": "0 MB"
        }
        
        if target_platform == Platform.MOBILE_REACT_NATIVE:
            preview.update({
                "estimated_files": 15 + len(components),
                "file_structure": {
                    "App.tsx": "Main application component",
                    "components/": f"{len(components)} component files",
                    "navigation/": "Navigation setup",
                    "styles/": "Global styles",
                    "package.json": "Dependencies and scripts"
                },
                "features": ["iOS Support", "Android Support", "Hot Reload", "Navigation"],
                "estimated_size": "2.5 MB"
            })
        
        elif target_platform == Platform.MOBILE_FLUTTER:
            preview.update({
                "estimated_files": 12 + len(components),
                "file_structure": {
                    "lib/main.dart": "Main application entry",
                    "lib/widgets/": f"{len(components)} widget files", 
                    "lib/screens/": "App screens",
                    "pubspec.yaml": "Dependencies and configuration"
                },
                "features": ["Multi-platform", "Hot Reload", "Material Design", "Cupertino"],
                "estimated_size": "3.0 MB"
            })
        
        return {
            "success": True,
            "preview": preview,
            "ready_to_export": len(components) > 0
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Preview failed: {str(e)}")