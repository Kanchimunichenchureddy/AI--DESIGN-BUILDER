import os
import uuid
import aiofiles
from pathlib import Path
from typing import List, Optional
from fastapi import UploadFile, HTTPException, status
from datetime import datetime
import mimetypes
import logging

from app.core.config import settings
from app.models.user import User

logger = logging.getLogger(__name__)


class FileService:
    
    @staticmethod
    async def save_uploaded_file(
        file: UploadFile,
        user: User,
        subfolder: str = "general"
    ) -> dict:
        """Save uploaded file to storage"""
        try:
            # Validate file type
            if file.content_type not in settings.ALLOWED_FILE_TYPES:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"File type {file.content_type} not allowed"
                )
            
            # Check file size
            file_content = await file.read()
            if len(file_content) > settings.MAX_FILE_SIZE:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"File size exceeds limit"
                )
            
            # Create upload directory
            upload_dir = Path(settings.UPLOAD_DIR) / str(user.tenant_id) / subfolder
            upload_dir.mkdir(parents=True, exist_ok=True)
            
            # Generate unique filename
            file_extension = Path(file.filename).suffix if file.filename else ""
            unique_filename = f"{uuid.uuid4()}{file_extension}"
            file_path = upload_dir / unique_filename
            
            # Save file
            async with aiofiles.open(file_path, 'wb') as f:
                await f.write(file_content)
            
            # Get file URL
            relative_path = file_path.relative_to(Path(settings.UPLOAD_DIR))
            file_url = f"/uploads/{relative_path}"
            
            return {
                "filename": file.filename,
                "stored_filename": unique_filename,
                "file_path": str(file_path),
                "file_size": len(file_content),
                "mime_type": file.content_type,
                "upload_url": file_url,
                "created_at": datetime.utcnow()
            }
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error saving file: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save file"
            )
    
    @staticmethod
    async def delete_file(file_path: str, user: User) -> bool:
        """Delete file from storage"""
        try:
            full_path = Path(settings.UPLOAD_DIR) / file_path
            tenant_dir = Path(settings.UPLOAD_DIR) / str(user.tenant_id)
            
            # Security check
            try:
                full_path.resolve().relative_to(tenant_dir.resolve())
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied"
                )
            
            if full_path.exists():
                full_path.unlink()
                return True
            return False
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error deleting file: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete file"
            )
    
    @staticmethod
    async def list_files(user: User, subfolder: Optional[str] = None) -> List[dict]:
        """List files for user's tenant"""
        try:
            tenant_dir = Path(settings.UPLOAD_DIR) / str(user.tenant_id)
            
            if not tenant_dir.exists():
                return []
            
            files = []
            search_dir = tenant_dir / subfolder if subfolder else tenant_dir
            
            if search_dir.exists():
                for file_path in search_dir.rglob("*"):
                    if file_path.is_file():
                        stat = file_path.stat()
                        mime_type, _ = mimetypes.guess_type(str(file_path))
                        relative_path = file_path.relative_to(Path(settings.UPLOAD_DIR))
                        
                        files.append({
                            "filename": file_path.name,
                            "file_path": str(relative_path),
                            "file_size": stat.st_size,
                            "mime_type": mime_type,
                            "upload_url": f"/uploads/{relative_path}",
                            "created_at": datetime.fromtimestamp(stat.st_ctime)
                        })
            
            files.sort(key=lambda x: x["created_at"], reverse=True)
            return files
            
        except Exception as e:
            logger.error(f"Error listing files: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to list files"
            )