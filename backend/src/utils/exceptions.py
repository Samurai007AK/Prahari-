from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse
from typing import Any, Optional
from .logger import logger

class AppException(HTTPException):
    def __init__(
        self,
        status_code: int,
        detail: str,
        error_code: Optional[str] = None,
        headers: Optional[dict] = None
    ):
        super().__init__(status_code=status_code, detail=detail, headers=headers)
        self.error_code = error_code

class ValidationError(AppException):
    def __init__(self, detail: str):
        super().__init__(status_code=422, detail=detail, error_code="VALIDATION_ERROR")

class NotFoundError(AppException):
    def __init__(self, resource: str, resource_id: str):
        detail = f"{resource} with id {resource_id} not found"
        super().__init__(status_code=404, detail=detail, error_code="NOT_FOUND")

class ProcessingError(AppException):
    def __init__(self, detail: str):
        super().__init__(status_code=500, detail=detail, error_code="PROCESSING_ERROR")

async def app_exception_handler(request: Request, exc: AppException):
    logger.error(f"AppException: {exc.detail}", extra={
        "status_code": exc.status_code,
        "error_code": exc.error_code,
        "path": request.url.path
    })
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.error_code,
                "message": exc.detail
            }
        }
    )