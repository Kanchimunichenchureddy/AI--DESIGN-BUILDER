from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
import logging

from app.core.database import get_database
from app.schemas.app import (
    ApplicationCreate, ApplicationUpdate, ApplicationResponse, ApplicationListResponse,
    AppSearchRequest, AppStatsResponse, AppExportRequest, AppDeployRequest
)
from app.services.app_service import ApplicationService
from app.services.file_service import FileService
from app.dependencies.auth import (
    get_current_user, get_current_tenant, require_user
)
from app.models.user import User
from app.models.tenant import Tenant

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def create_application(
    app_data: ApplicationCreate,
    current_user: User = Depends(require_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_database)
):
    """Create a new application"""
    try:
        application = await ApplicationService.create_application(
            app_data, current_user, current_tenant, db
        )
        return ApplicationResponse.from_orm(application)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_application: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create application"
        )


@router.get("/", response_model=List[ApplicationListResponse])
async def list_applications(
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = Query(None),
    app_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None)
):
    """List applications for current tenant"""
    try:
        # Build search request
        search_request = None
        if any([search, app_type, status]):
            from app.schemas.app import AppType, AppStatus
            search_request = AppSearchRequest(
                query=search,
                app_type=AppType(app_type) if app_type else None,
                status=AppStatus(status) if status else None
            )
        
        applications, total = await ApplicationService.list_applications(
            current_user, db, search_request, skip, limit
        )
        
        return [ApplicationListResponse.from_orm(app) for app in applications]
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in list_applications: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve applications"
        )


@router.get("/stats", response_model=AppStatsResponse)
async def get_application_stats(
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Get application statistics"""
    try:
        stats = await ApplicationService.get_application_stats(current_user, db)
        return stats
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_application_stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve statistics"
        )


@router.get("/{app_id}", response_model=ApplicationResponse)
async def get_application(
    app_id: int,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database),
    include_components: bool = Query(False)
):
    """Get specific application"""
    try:
        application = await ApplicationService.get_application(
            app_id, current_user, db, include_components
        )
        
        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        return ApplicationResponse.from_orm(application)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_application: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve application"
        )


@router.put("/{app_id}", response_model=ApplicationResponse)
async def update_application(
    app_id: int,
    app_update: ApplicationUpdate,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Update application"""
    try:
        application = await ApplicationService.update_application(
            app_id, app_update, current_user, db
        )
        
        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        return ApplicationResponse.from_orm(application)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_application: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update application"
        )


@router.delete("/{app_id}")
async def delete_application(
    app_id: int,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Delete application"""
    try:
        success = await ApplicationService.delete_application(
            app_id, current_user, db
        )
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        return {"message": "Application deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_application: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete application"
        )


@router.post("/{app_id}/clone", response_model=ApplicationResponse)
async def clone_application(
    app_id: int,
    new_name: str = Query(..., description="Name for the cloned application"),
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Clone an existing application"""
    try:
        cloned_app = await ApplicationService.clone_application(
            app_id, new_name, current_user, db
        )
        
        if not cloned_app:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        return ApplicationResponse.from_orm(cloned_app)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in clone_application: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to clone application"
        )


# File upload endpoints for applications
@router.post("/{app_id}/upload")
async def upload_file(
    app_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Upload file for application"""
    try:
        # Verify app exists
        application = await ApplicationService.get_application(
            app_id, current_user, db
        )
        
        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        # Save file
        file_info = await FileService.save_uploaded_file(
            file, current_user, f"apps/{app_id}"
        )
        
        return file_info
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in upload_file: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to upload file"
        )


@router.get("/{app_id}/files")
async def list_application_files(
    app_id: int,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """List files for application"""
    try:
        # Verify app exists
        application = await ApplicationService.get_application(
            app_id, current_user, db
        )
        
        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found"
            )
        
        files = await FileService.list_files(
            current_user, f"apps/{app_id}"
        )
        
        return {"files": files, "total": len(files)}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in list_application_files: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list files"
        )