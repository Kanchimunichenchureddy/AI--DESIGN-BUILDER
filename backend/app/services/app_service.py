from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func, or_, desc, asc
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, status
from typing import List, Optional, Dict, Any, Tuple
import logging
import uuid
import os
from datetime import datetime

from app.models.application import Application, AppStatus, AppType
from app.models.component import Component
from app.models.user import User
from app.models.tenant import Tenant
from app.schemas.app import (
    ApplicationCreate, ApplicationUpdate, ApplicationResponse,
    AppSearchRequest, AppStatsResponse
)
from app.core.config import settings

logger = logging.getLogger(__name__)


class ApplicationService:
    
    @staticmethod
    async def create_application(
        app_data: ApplicationCreate,
        user: User,
        tenant: Tenant,
        db: AsyncSession
    ) -> Application:
        """Create a new application"""
        try:
            # Check tenant limits
            result = await db.execute(
                select(func.count(Application.id)).where(
                    Application.tenant_id == tenant.id
                )
            )
            app_count = result.scalar()
            
            if app_count >= tenant.max_apps:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"App limit reached. Maximum {tenant.max_apps} apps allowed for {tenant.plan} plan"
                )
            
            # Check if slug is unique within tenant
            if app_data.slug:
                result = await db.execute(
                    select(Application).where(
                        and_(
                            Application.tenant_id == tenant.id,
                            Application.slug == app_data.slug
                        )
                    )
                )
                existing_app = result.scalar_one_or_none()
                
                if existing_app:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Slug already exists in this tenant"
                    )
            
            # Create application
            application = Application(
                name=app_data.name,
                description=app_data.description,
                app_type=app_data.app_type.value,
                tenant_id=tenant.id,
                creator_id=user.id,
                slug=app_data.slug,
                config=app_data.config,
                theme=app_data.theme or ApplicationService._default_theme(),
                is_public=app_data.is_public,
                status=AppStatus.DRAFT.value,
                share_token=str(uuid.uuid4())
            )
            
            db.add(application)
            await db.commit()
            await db.refresh(application)
            
            logger.info(f"Created application {application.id} by user {user.id}")
            
            return application
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error creating application: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create application"
            )
    
    @staticmethod
    async def get_application(
        app_id: int,
        user: User,
        db: AsyncSession,
        include_components: bool = False
    ) -> Optional[Application]:
        """Get application by ID within user's tenant"""
        try:
            query = select(Application).where(
                and_(
                    Application.id == app_id,
                    Application.tenant_id == user.tenant_id
                )
            )
            
            if include_components:
                query = query.options(selectinload(Application.app_components))
            
            result = await db.execute(query)
            application = result.scalar_one_or_none()
            
            if application and include_components:
                # Update last accessed time
                application.last_accessed = datetime.utcnow()
                await db.commit()
            
            return application
            
        except Exception as e:
            logger.error(f"Error getting application: {e}")
            return None
    
    @staticmethod
    async def list_applications(
        user: User,
        db: AsyncSession,
        search_request: Optional[AppSearchRequest] = None,
        skip: int = 0,
        limit: int = 100
    ) -> Tuple[List[Application], int]:
        """List applications for user's tenant with search and filters"""
        try:
            query = select(Application).where(Application.tenant_id == user.tenant_id)
            count_query = select(func.count(Application.id)).where(Application.tenant_id == user.tenant_id)
            
            # Apply filters if search request provided
            if search_request:
                filters = []
                
                if search_request.query:
                    search_term = f"%{search_request.query}%"
                    filters.append(
                        or_(
                            Application.name.ilike(search_term),
                            Application.description.ilike(search_term)
                        )
                    )
                
                if search_request.app_type:
                    filters.append(Application.app_type == search_request.app_type.value)
                
                if search_request.status:
                    filters.append(Application.status == search_request.status.value)
                
                if search_request.created_after:
                    filters.append(Application.created_at >= search_request.created_after)
                
                if search_request.created_before:
                    filters.append(Application.created_at <= search_request.created_before)
                
                if filters:
                    filter_condition = and_(*filters)
                    query = query.where(filter_condition)
                    count_query = count_query.where(filter_condition)
                
                # Apply sorting
                sort_field = getattr(Application, search_request.sort_by, Application.created_at)
                if search_request.sort_order == "asc":
                    query = query.order_by(asc(sort_field))
                else:
                    query = query.order_by(desc(sort_field))
            else:
                query = query.order_by(desc(Application.created_at))
            
            # Apply pagination
            query = query.offset(skip).limit(limit)
            
            # Execute queries
            result = await db.execute(query)
            applications = result.scalars().all()
            
            count_result = await db.execute(count_query)
            total_count = count_result.scalar()
            
            return applications, total_count
            
        except Exception as e:
            logger.error(f"Error listing applications: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to retrieve applications"
            )
    
    @staticmethod
    async def update_application(
        app_id: int,
        app_update: ApplicationUpdate,
        user: User,
        db: AsyncSession
    ) -> Optional[Application]:
        """Update application"""
        try:
            application = await ApplicationService.get_application(app_id, user, db)
            
            if not application:
                return None
            
            # Check permissions - only creator or admin can update
            if application.creator_id != user.id and user.role != "admin":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Permission denied"
                )
            
            # Check slug uniqueness if being updated
            if app_update.slug and app_update.slug != application.slug:
                result = await db.execute(
                    select(Application).where(
                        and_(
                            Application.tenant_id == user.tenant_id,
                            Application.slug == app_update.slug,
                            Application.id != app_id
                        )
                    )
                )
                existing_app = result.scalar_one_or_none()
                
                if existing_app:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Slug already exists in this tenant"
                    )
            
            # Update fields
            update_data = app_update.dict(exclude_unset=True)
            
            for field, value in update_data.items():
                if hasattr(application, field):
                    if field in ["app_type", "status"] and hasattr(value, "value"):
                        setattr(application, field, value.value)
                    else:
                        setattr(application, field, value)
            
            await db.commit()
            await db.refresh(application)
            
            logger.info(f"Updated application {app_id} by user {user.id}")
            
            return application
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error updating application: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update application"
            )
    
    @staticmethod
    async def delete_application(
        app_id: int,
        user: User,
        db: AsyncSession
    ) -> bool:
        """Delete application and all its components"""
        try:
            application = await ApplicationService.get_application(app_id, user, db)
            
            if not application:
                return False
            
            # Check permissions - only creator or admin can delete
            if application.creator_id != user.id and user.role != "admin":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Permission denied"
                )
            
            # Delete application (cascades to components via foreign key)
            await db.delete(application)
            await db.commit()
            
            logger.info(f"Deleted application {app_id} by user {user.id}")
            
            return True
            
        except HTTPException:
            raise
        except Exception as e:
            await db.rollback()
            logger.error(f"Error deleting application: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete application"
            )
    
    @staticmethod
    async def clone_application(
        app_id: int,
        new_name: str,
        user: User,
        db: AsyncSession
    ) -> Optional[Application]:
        """Clone an existing application"""
        try:
            # Get original application with components
            original_app = await ApplicationService.get_application(
                app_id, user, db, include_components=True
            )
            
            if not original_app:
                return None
            
            # Create new application
            new_app = Application(
                name=new_name,
                description=f"Copy of {original_app.description}" if original_app.description else None,
                app_type=original_app.app_type,
                tenant_id=original_app.tenant_id,
                creator_id=user.id,
                config=original_app.config,
                components=original_app.components,
                theme=original_app.theme,
                is_public=False,  # Clones start as private
                status=AppStatus.DRAFT.value,
                share_token=str(uuid.uuid4())
            )
            
            db.add(new_app)
            await db.flush()  # Get the new app ID
            
            # Clone components if any exist
            if original_app.app_components:
                component_id_mapping = {}  # Map old IDs to new IDs
                
                # First pass: create all components
                for original_component in original_app.app_components:
                    new_component = Component(
                        name=original_component.name,
                        type=original_component.type,
                        app_id=new_app.id,
                        parent_id=None,  # Will be updated in second pass
                        position_x=original_component.position_x,
                        position_y=original_component.position_y,
                        width=original_component.width,
                        height=original_component.height,
                        z_index=original_component.z_index,
                        order=original_component.order,
                        props=original_component.props,
                        styles=original_component.styles,
                        events=original_component.events,
                        responsive_config=original_component.responsive_config,
                        is_visible=original_component.is_visible,
                        is_locked=original_component.is_locked
                    )
                    
                    db.add(new_component)
                    await db.flush()
                    
                    component_id_mapping[original_component.id] = new_component.id
                
                # Second pass: update parent references
                for original_component in original_app.app_components:
                    if original_component.parent_id:
                        new_component_id = component_id_mapping[original_component.id]
                        new_parent_id = component_id_mapping.get(original_component.parent_id)
                        
                        if new_parent_id:
                            result = await db.execute(
                                select(Component).where(Component.id == new_component_id)
                            )
                            new_component = result.scalar_one()
                            new_component.parent_id = new_parent_id
            
            await db.commit()
            await db.refresh(new_app)
            
            logger.info(f"Cloned application {app_id} to {new_app.id} by user {user.id}")
            
            return new_app
            
        except Exception as e:
            await db.rollback()
            logger.error(f"Error cloning application: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to clone application"
            )
    
    @staticmethod
    async def get_application_stats(
        user: User,
        db: AsyncSession
    ) -> AppStatsResponse:
        """Get application statistics for user's tenant"""
        try:
            # Total apps
            result = await db.execute(
                select(func.count(Application.id)).where(Application.tenant_id == user.tenant_id)
            )
            total_apps = result.scalar()
            
            # Apps by status
            result = await db.execute(
                select(Application.status, func.count(Application.id))
                .where(Application.tenant_id == user.tenant_id)
                .group_by(Application.status)
            )
            apps_by_status = dict(result.all())
            
            # Apps by type
            result = await db.execute(
                select(Application.app_type, func.count(Application.id))
                .where(Application.tenant_id == user.tenant_id)
                .group_by(Application.app_type)
            )
            apps_by_type = dict(result.all())
            
            # Total components
            result = await db.execute(
                select(func.count(Component.id))
                .join(Application)
                .where(Application.tenant_id == user.tenant_id)
            )
            total_components = result.scalar() or 0
            
            # Average components per app
            avg_components = total_components / total_apps if total_apps > 0 else 0
            
            # Recent activity (last 10 apps)
            result = await db.execute(
                select(Application.id, Application.name, Application.updated_at, Application.status)
                .where(Application.tenant_id == user.tenant_id)
                .order_by(desc(Application.updated_at))
                .limit(10)
            )
            
            recent_activity = [
                {
                    "app_id": app.id,
                    "app_name": app.name,
                    "updated_at": app.updated_at,
                    "status": app.status
                }
                for app in result.all()
            ]
            
            return AppStatsResponse(
                total_apps=total_apps,
                apps_by_status=apps_by_status,
                apps_by_type=apps_by_type,
                total_components=total_components,
                avg_components_per_app=round(avg_components, 1),
                recent_activity=recent_activity
            )
            
        except Exception as e:
            logger.error(f"Error getting application stats: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to retrieve application statistics"
            )
    
    @staticmethod
    def _default_theme() -> Dict[str, Any]:
        """Get default theme configuration"""
        return {
            "primaryColor": "#3B82F6",
            "secondaryColor": "#1F2937",
            "backgroundColor": "#FFFFFF",
            "textColor": "#111827",
            "fontFamily": "Inter, system-ui, sans-serif",
            "borderRadius": "8px",
            "spacing": {
                "xs": "4px",
                "sm": "8px",
                "md": "16px",
                "lg": "24px",
                "xl": "32px"
            },
            "breakpoints": {
                "sm": "640px",
                "md": "768px",
                "lg": "1024px",
                "xl": "1280px"
            }
        }