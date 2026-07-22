from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from datetime import datetime
import asyncio
import json

from ..models.status import SystemStatus
from ..middleware.auth import get_current_user
from ..utils.logger import logger

from ..services.queue_rate_limiter import request_queue
from ..services.request_storage import request_storage
from ..middleware.auth import get_current_user
from ..utils.logger import logger

router = APIRouter()

class StatusResponse(BaseModel):
    backend_health: str
    queue_length: int
    average_processing_time_seconds: float
    active_requests: int
    total_requests_processed: int
    last_updated: datetime

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections[:]:
            try:
                await connection.send_json(message)
            except Exception:
                self.disconnect(connection)

manager = ConnectionManager()

def _build_current_status(user_id: str) -> dict:
    q_stats = request_queue.get_stats()
    u_stats = request_storage.get_user_stats(user_id)
    return {
        "backend_health": "healthy",
        "queue_length": q_stats["queue_size"],
        "average_processing_time_seconds": 1.5,
        "active_requests": q_stats["current_processing"] + u_stats["pending"],
        "total_requests_processed": u_stats["completed"] + u_stats["failed"],
        "last_updated": datetime.utcnow()
    }

@router.get("/", response_model=StatusResponse)
async def get_status(
    current_user: dict = Depends(get_current_user)
):
    logger.info("System status retrieved", extra={
        "user_id": current_user["user_id"]
    })
    status_dict = _build_current_status(current_user["user_id"])
    return StatusResponse(**status_dict)

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            status_dict = _build_current_status("anonymous")
            status_dict["last_updated"] = status_dict["last_updated"].isoformat()
            await websocket.send_json(status_dict)
            await asyncio.sleep(5)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)