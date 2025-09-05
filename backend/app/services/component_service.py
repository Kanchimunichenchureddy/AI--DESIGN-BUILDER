from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func, or_, desc, asc, delete
from fastapi import HTTPException, status
from typing import List, Optional, Dict, Any, Tuple
import logging
from datetime import datetime

from app.models.component import Component, ComponentType
from app.models.application import Application
from app.models.user import User
from app.schemas.app import (
    ComponentCreate, ComponentUpdate, ComponentResponse,
    ComponentSearchRequest, ComponentStatsResponse,
    ComponentBulkCreate, ComponentBulkUpdate, ComponentBulkDelete
)

logger = logging.getLogger(__name__)


class ComponentService:
    
    @staticmethod
    async def create_component(
        component_data: ComponentCreate,
        user: User,
        db: AsyncSession
    ) -> Component:
        """Create a new component"""
        try:
            # Verify app exists and user has access
            result = await db.execute(
                select(Application).where(
                    and_(
                        Application.id == component_data.app_id,
                        Application.tenant_id == user.tenant_id
                    )
                )
            )
            application = result.scalar_one_or_none()
            
            if not application:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Application not found"
                )
            
            # Create component
            component = Component(
                name=component_data.name,
                type=component_data.type.value,
                app_id=component_data.app_id,
                parent_id=component_data.parent_id,
                position_x=component_data.position_x,
                position_y=component_data.position_y,
                width=component_data.width,
                height=component_data.height,
                z_index=component_data.z_index,
                order=component_data.order,
                props=component_data.props,
                styles=component_data.styles,
                events=component_data.events,
                responsive_config=component_data.responsive_config,
                is_visible=component_data.is_visible,
                is_locked=component_data.is_locked
            )
            
            db.add(component)
            await db.commit()
            await db.refresh(component)
            
            # Update application timestamp
            application.updated_at = datetime.utcnow()
            await db.commit()
            
            logger.info(f"Created component {component.id} in app {component_data.app_id}")
            
            return component
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error creating component: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create component"
            )
    
    @staticmethod
    async def get_component(
        component_id: int,
        user: User,
        db: AsyncSession,
        include_children: bool = False
    ) -> Optional[Component]:
        """Get component by ID within user's tenant"""
        try:
            query = select(Component).join(Application).where(
                and_(
                    Component.id == component_id,
                    Application.tenant_id == user.tenant_id
                )
            )
            
            result = await db.execute(query)
            return result.scalar_one_or_none()
            
        except Exception as e:
            logger.error(f"Error getting component: {e}")
            return None
    
    @staticmethod
    async def list_components(
        app_id: int,
        user: User,
        db: AsyncSession,
        search_request: Optional[ComponentSearchRequest] = None,
        skip: int = 0,
        limit: int = 1000,
        include_hierarchy: bool = False
    ) -> Tuple[List[Component], int]:
        """List components for an application"""
        try:
            # Verify app access
            result = await db.execute(
                select(Application).where(
                    and_(
                        Application.id == app_id,
                        Application.tenant_id == user.tenant_id
                    )
                )
            )
            application = result.scalar_one_or_none()
            
            if not application:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Application not found"
                )
            
            query = select(Component).where(Component.app_id == app_id)
            count_query = select(func.count(Component.id)).where(Component.app_id == app_id)
            
            # Apply filters
            if search_request:
                filters = []
                
                if search_request.query:
                    search_term = f"%{search_request.query}%"
                    filters.append(Component.name.ilike(search_term))
                
                if search_request.component_type:
                    filters.append(Component.type == search_request.component_type.value)
                
                if search_request.parent_id is not None:
                    filters.append(Component.parent_id == search_request.parent_id)
                
                if filters:
                    filter_condition = and_(*filters)
                    query = query.where(filter_condition)
                    count_query = count_query.where(filter_condition)
                
                # Apply sorting
                sort_field = getattr(Component, search_request.sort_by, Component.order)
                if search_request.sort_order == "asc":
                    query = query.order_by(asc(sort_field))
                else:
                    query = query.order_by(desc(sort_field))
            else:
                query = query.order_by(Component.order, Component.created_at)
            
            # Apply pagination
            query = query.offset(skip).limit(limit)
            
            # Execute queries
            result = await db.execute(query)
            components = result.scalars().all()
            
            count_result = await db.execute(count_query)
            total_count = count_result.scalar()
            
            return components, total_count
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error listing components: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to retrieve components"
            )
    
    @staticmethod
    async def update_component(
        component_id: int,
        component_update: ComponentUpdate,
        user: User,
        db: AsyncSession
    ) -> Optional[Component]:
        """Update component"""
        try:
            component = await ComponentService.get_component(component_id, user, db)
            
            if not component:
                return None
            
            # Update fields
            update_data = component_update.dict(exclude_unset=True)
            
            for field, value in update_data.items():
                if hasattr(component, field):
                    if field == "type" and hasattr(value, "value"):
                        setattr(component, field, value.value)
                    else:
                        setattr(component, field, value)
            
            await db.commit()
            await db.refresh(component)
            
            logger.info(f"Updated component {component_id}")
            
            return component
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error updating component: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update component"
            )
    
    @staticmethod
    async def delete_component(
        component_id: int,
        user: User,
        db: AsyncSession,
        cascade: bool = True
    ) -> bool:
        """Delete component"""
        try:
            component = await ComponentService.get_component(component_id, user, db)
            
            if not component:
                return False
            
            # Delete the component (cascade handled by DB)
            await db.delete(component)
            await db.commit()
            
            logger.info(f"Deleted component {component_id}")
            
            return True
            
        except Exception as e:
            await db.rollback()
            logger.error(f"Error deleting component: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete component"
            )
    
    @staticmethod
    async def get_component_tree(
        app_id: int,
        user: User,
        db: AsyncSession,
        parent_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """Get hierarchical component tree"""
        try:
            # Verify app access
            result = await db.execute(
                select(Application).where(
                    and_(
                        Application.id == app_id,
                        Application.tenant_id == user.tenant_id
                    )
                )
            )
            application = result.scalar_one_or_none()
            
            if not application:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Application not found"
                )
            
            # Get all components
            result = await db.execute(
                select(Component)
                .where(Component.app_id == app_id)
                .order_by(Component.order, Component.created_at)
            )
            all_components = result.scalars().all()
            
            # Build simple tree structure
            tree = []
            for comp in all_components:
                if comp.parent_id == parent_id:
                    comp_data = {
                        "id": comp.id,
                        "name": comp.name,
                        "type": comp.type,
                        "position_x": comp.position_x,
                        "position_y": comp.position_y,
                        "width": comp.width,
                        "height": comp.height,
                        "is_visible": comp.is_visible,
                        "props": comp.props,
                        "styles": comp.styles
                    }
                    tree.append(comp_data)
            
            return tree
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error getting component tree: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to retrieve component tree"
            )
    
    @staticmethod
    async def get_component_stats(
        app_id: int,
        user: User,
        db: AsyncSession
    ) -> ComponentStatsResponse:
        """Get component statistics"""
        try:
            # Verify app access
            result = await db.execute(
                select(Application).where(
                    and_(
                        Application.id == app_id,
                        Application.tenant_id == user.tenant_id
                    )
                )
            )
            application = result.scalar_one_or_none()
            
            if not application:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Application not found"
                )
            
            # Total components
            result = await db.execute(
                select(func.count(Component.id)).where(Component.app_id == app_id)
            )
            total_components = result.scalar()
            
            # Components by type
            result = await db.execute(
                select(Component.type, func.count(Component.id))
                .where(Component.app_id == app_id)
                .group_by(Component.type)
            )
            components_by_type = dict(result.all())
            
            return ComponentStatsResponse(
                total_components=total_components,
                components_by_type=components_by_type,
                nested_depth=1,  # Simplified
                last_modified=datetime.utcnow()
            )
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error getting component stats: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to retrieve component statistics"
            )
    
    @staticmethod
    async def bulk_create_components(
        bulk_data: ComponentBulkCreate,
        user: User,
        db: AsyncSession
    ) -> List[Component]:
        """Create multiple components"""
        try:
            # Verify app access
            result = await db.execute(
                select(Application).where(
                    and_(
                        Application.id == bulk_data.app_id,
                        Application.tenant_id == user.tenant_id
                    )
                )
            )
            application = result.scalar_one_or_none()
            
            if not application:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Application not found"
                )
            
            components = []
            for component_data in bulk_data.components:
                component = Component(
                    name=component_data.name,
                    type=component_data.type.value,
                    app_id=bulk_data.app_id,
                    parent_id=component_data.parent_id,
                    position_x=component_data.position_x,
                    position_y=component_data.position_y,
                    width=component_data.width,
                    height=component_data.height,
                    props=component_data.props,
                    styles=component_data.styles
                )
                
                db.add(component)
                components.append(component)
            
            await db.commit()
            
            # Refresh all components
            for component in components:
                await db.refresh(component)
            
            return components
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error bulk creating components: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create components"
            )
    
    @staticmethod
    async def bulk_update_components(
        bulk_data: ComponentBulkUpdate,
        user: User,
        db: AsyncSession
    ) -> List[Component]:
        """Update multiple components"""
        try:
            updated_components = []
            
            for update_item in bulk_data.components:
                component_id = update_item["id"]
                updates = update_item["updates"]
                
                component = await ComponentService.get_component(component_id, user, db)
                if component:
                    for field, value in updates.items():
                        if hasattr(component, field):
                            setattr(component, field, value)
                    updated_components.append(component)
            
            await db.commit()
            return updated_components
            
        except Exception as e:
            await db.rollback()
            logger.error(f"Error bulk updating components: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update components"
            )
    
    @staticmethod
    async def bulk_delete_components(
        bulk_data: ComponentBulkDelete,
        user: User,
        db: AsyncSession
    ) -> int:
        """Delete multiple components"""
        try:
            deleted_count = 0
            
            for component_id in bulk_data.component_ids:
                component = await ComponentService.get_component(component_id, user, db)
                if component:
                    await db.delete(component)
                    deleted_count += 1
            
            await db.commit()
            return deleted_count
            
        except Exception as e:
            await db.rollback()
            logger.error(f"Error bulk deleting components: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete components"
            )