from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def workflows_root():
    return {"message": "Workflow management endpoints"}

# Routes will be implemented in subsequent tasks