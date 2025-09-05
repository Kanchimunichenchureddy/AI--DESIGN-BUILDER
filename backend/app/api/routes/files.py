from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
import logging

from app.core.database import get_database
from app.services.file_service import FileService
from app.dependencies.auth import get_current_user, require_user
from app.models.user import User

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    subfolder: str = Query("general", description="Subfolder to organize files"),
    current_user: User = Depends(require_user)
):
    """Upload a single file"""
    try:
        result = await FileService.save_uploaded_file(
            file, current_user, subfolder
        )
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in upload_file: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to upload file"
        )


@router.post("/upload-multiple")
async def upload_multiple_files(
    files: List[UploadFile] = File(...),
    subfolder: str = Query("general", description="Subfolder to organize files"),
    current_user: User = Depends(require_user)
):
    """Upload multiple files"""
    try:
        results = []
        for file in files:
            try:
                result = await FileService.save_uploaded_file(
                    file, current_user, subfolder
                )
                results.append(result)
            except HTTPException as e:
                results.append({
                    "filename": file.filename,
                    "error": e.detail,
                    "status": "failed"
                })
        
        return {"results": results, "total": len(results)}
        
    except Exception as e:
        logger.error(f"Error in upload_multiple_files: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to upload files"
        )


@router.get("/list")
async def list_files(
    subfolder: Optional[str] = Query(None, description="Filter by subfolder"),
    current_user: User = Depends(require_user)
):
    """List uploaded files for current tenant"""
    try:
        files = await FileService.list_files(current_user, subfolder)
        return {"files": files, "total": len(files)}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in list_files: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list files"
        )


@router.delete("/delete")
async def delete_file(
    file_path: str = Query(..., description="Path of file to delete"),
    current_user: User = Depends(require_user)
):
    """Delete an uploaded file"""
    try:
        success = await FileService.delete_file(file_path, current_user)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found"
            )
        
        return {"message": "File deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_file: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete file"
        )