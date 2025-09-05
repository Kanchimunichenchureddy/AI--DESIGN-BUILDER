from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional, Dict, Any
import logging

from app.core.database import get_database
from app.schemas.app import (
    ComponentCreate, ComponentUpdate, ComponentResponse,
    ComponentSearchRequest, ComponentStatsResponse,
    ComponentBulkCreate, ComponentBulkUpdate, ComponentBulkDelete
)
from app.services.component_service import ComponentService
from app.dependencies.auth import get_current_user, require_user
from app.models.user import User

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/", response_model=ComponentResponse, status_code=status.HTTP_201_CREATED)
async def create_component(
    component_data: ComponentCreate,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Create a new component"""
    try:
        component = await ComponentService.create_component(
            component_data, current_user, db
        )
        return ComponentResponse.from_orm(component)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_component: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create component"
        )


@router.get("/app/{app_id}", response_model=List[ComponentResponse])
async def list_components(
    app_id: int,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database),
    skip: int = Query(0, ge=0),
    limit: int = Query(1000, ge=1, le=10000),
    parent_id: Optional[int] = Query(None),
    component_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    include_hierarchy: bool = Query(False)
):
    """List components for an application"""
    try:
        # Build search request
        search_request = None
        if any([search, component_type, parent_id is not None]):
            from app.schemas.app import ComponentType
            search_request = ComponentSearchRequest(
                app_id=app_id,
                query=search,
                component_type=ComponentType(component_type) if component_type else None,
                parent_id=parent_id
            )
        
        components, total = await ComponentService.list_components(
            app_id, current_user, db, search_request, skip, limit, include_hierarchy
        )
        
        return [ComponentResponse.from_orm(comp) for comp in components]
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in list_components: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve components"
        )


@router.get("/app/{app_id}/tree")
async def get_component_tree(
    app_id: int,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database),
    parent_id: Optional[int] = Query(None)
):
    """Get hierarchical component tree"""
    try:
        tree = await ComponentService.get_component_tree(
            app_id, current_user, db, parent_id
        )
        return {"tree": tree}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_component_tree: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve component tree"
        )


@router.get("/app/{app_id}/stats", response_model=ComponentStatsResponse)
async def get_component_stats(
    app_id: int,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Get component statistics for an application"""
    try:
        stats = await ComponentService.get_component_stats(
            app_id, current_user, db
        )
        return stats
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_component_stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve component statistics"
        )


@router.get("/{component_id}", response_model=ComponentResponse)
async def get_component(
    component_id: int,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database),
    include_children: bool = Query(False)
):
    """Get specific component"""
    try:
        component = await ComponentService.get_component(
            component_id, current_user, db, include_children
        )
        
        if not component:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Component not found"
            )
        
        return ComponentResponse.from_orm(component)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_component: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve component"
        )


@router.put("/{component_id}", response_model=ComponentResponse)
async def update_component(
    component_id: int,
    component_update: ComponentUpdate,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Update component"""
    try:
        component = await ComponentService.update_component(
            component_id, component_update, current_user, db
        )
        
        if not component:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Component not found"
            )
        
        return ComponentResponse.from_orm(component)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_component: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update component"
        )


@router.delete("/{component_id}")
async def delete_component(
    component_id: int,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database),
    cascade: bool = Query(True, description="Delete child components")
):
    """Delete component"""
    try:
        success = await ComponentService.delete_component(
            component_id, current_user, db, cascade
        )
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Component not found"
            )
        
        return {"message": "Component deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_component: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete component"
        )


# Bulk operations
@router.post("/bulk/create", response_model=List[ComponentResponse])
async def bulk_create_components(
    bulk_data: ComponentBulkCreate,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Create multiple components in one operation"""
    try:
        components = await ComponentService.bulk_create_components(
            bulk_data, current_user, db
        )
        return [ComponentResponse.from_orm(comp) for comp in components]
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in bulk_create_components: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create components"
        )


@router.put("/bulk/update", response_model=List[ComponentResponse])
async def bulk_update_components(
    bulk_data: ComponentBulkUpdate,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Update multiple components in one operation"""
    try:
        components = await ComponentService.bulk_update_components(
            bulk_data, current_user, db
        )
        return [ComponentResponse.from_orm(comp) for comp in components]
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in bulk_update_components: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update components"
        )


@router.delete("/bulk/delete")
async def bulk_delete_components(
    bulk_data: ComponentBulkDelete,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_database)
):
    """Delete multiple components in one operation"""
    try:
        deleted_count = await ComponentService.bulk_delete_components(
            bulk_data, current_user, db
        )
        return {
            "message": f"Successfully deleted {deleted_count} components",
            "deleted_count": deleted_count
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in bulk_delete_components: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete components"
        )