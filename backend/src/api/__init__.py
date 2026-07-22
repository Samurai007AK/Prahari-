from fastapi import APIRouter
from .requests import router as requests_router
from .results import router as results_router
from .status import router as status_router

api_router = APIRouter()

api_router.include_router(requests_router, prefix="/requests", tags=["requests"])
api_router.include_router(results_router, prefix="/results", tags=["results"])
api_router.include_router(status_router, prefix="/status", tags=["status"])