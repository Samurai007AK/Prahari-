from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import os
import time
from datetime import datetime

from .api import api_router
from .utils.exceptions import AppException, app_exception_handler
from .utils.logger import logger
from .services.request_storage import request_storage
from .services.session_state import session_state
from .services.timeout_handler import timeout_handler
from .services.queue_rate_limiter import rate_limiter, request_queue

load_dotenv()

app = FastAPI(
    title="AI-Powered Dashboard API",
    description="Backend API for AI processing requests",
    version="1.0.0"
)

app.add_middleware(GZipMiddleware, minimum_size=1000)

app.add_middleware(
    TrustedHostMiddleware, 
    allowed_hosts=["localhost", "127.0.0.1", "*.localhost"]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

app.add_exception_handler(AppException, app_exception_handler)

start_time = time.time()

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {str(exc)}", extra={
        "path": request.url.path,
        "method": request.method
    })
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred"
            }
        }
    )

@app.get("/")
async def root():
    return {"message": "AI-Powered Dashboard API"}

@app.get("/health")
async def health():
    uptime = time.time() - start_time
    session_stats = session_state.get_system_stats()
    queue_stats = request_queue.get_stats()
    
    return {
        "status": "healthy",
        "uptime": uptime,
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "sessions": session_stats,
        "queue": queue_stats
    }

@app.get("/metrics")
async def metrics():
    uptime = time.time() - start_time
    session_stats = session_state.get_system_stats()
    queue_stats = request_queue.get_stats()
    
    return {
        "uptime_seconds": uptime,
        "timestamp": datetime.utcnow().isoformat(),
        "status": "operational",
        "sessions": session_stats,
        "queue": queue_stats
    }