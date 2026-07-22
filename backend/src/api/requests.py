from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional
from datetime import datetime
import uuid

from ..models.request import Request, RequestStatus
from ..middleware.auth import get_current_user
from ..services.request_storage import request_storage
from ..utils.logger import logger

import asyncio
from fastapi import APIRouter, Depends, Query, HTTPException

from ..models.request import Request, RequestStatus
from ..middleware.auth import get_current_user
from ..services.request_storage import request_storage
from ..services.queue_rate_limiter import rate_limiter, request_queue
from ..services.timeout_handler import timeout_handler
from ...agents.risk_agent_langgraph import analyze_text_query
from ..utils.logger import logger

router = APIRouter()

class RequestCreate(BaseModel):
    input_data: Dict[str, Any] = Field(..., description="Input data for AI processing")
    processing_type: str = Field(default="analysis", description="Type of processing")

class RequestResponse(BaseModel):
    id: str
    request_id: str
    status: str
    message: str
    created_at: datetime

class RequestListItem(BaseModel):
    id: str
    status: str
    created_at: str
    processing_type: Optional[str] = None

async def _process_background_request(request_id: str, user_id: str, input_data: Dict[str, Any], processing_type: str):
    try:
        await request_queue.start_processing()
        timeout_handler.register_task(request_id)
        request_storage.update_request(request_id, user_id, {"status": "processing"})
        
        # Simulate slight processing delay for real-time demonstration
        await asyncio.sleep(1.0)

        raw_text = " ".join(str(v) for v in input_data.values() if isinstance(v, str))
        analysis_result = analyze_text_query(raw_text, processing_type)

        request_storage.update_request(request_id, user_id, {
            "status": "completed",
            "result": analysis_result
        })
        logger.info(f"Request {request_id} processed successfully by LangGraph risk agent.")
    except Exception as e:
        logger.error(f"Error processing request {request_id}: {str(e)}")
        request_storage.update_request(request_id, user_id, {"status": "failed", "error": str(e)})
    finally:
        timeout_handler.unregister_task(request_id)
        await request_queue.stop_processing()

@router.post("/", response_model=RequestResponse)
async def create_request(
    request: RequestCreate,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user["user_id"]
    is_allowed = await rate_limiter.check_rate_limit(user_id)
    if not is_allowed:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Maximum 60 requests per minute.")

    # 10MB payload size check
    str_data = str(request.input_data)
    if len(str_data.encode('utf-8')) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Input data exceeds 10MB limit.")

    request_id = str(uuid.uuid4())
    
    new_request = Request(
        id=request_id,
        user_id=user_id,
        input_data=request.input_data,
        status=RequestStatus.PENDING,
        created_at=datetime.utcnow()
    )
    
    request_storage.add_request(
        request_id=request_id,
        user_id=user_id,
        request_data={
            "input_data": request.input_data,
            "processing_type": request.processing_type,
            "status": "pending"
        }
    )

    await request_queue.enqueue(request_id, user_id, request.input_data)
    asyncio.create_task(_process_background_request(request_id, user_id, request.input_data, request.processing_type))
    
    logger.info(f"Request created: {request_id}", extra={
        "user_id": user_id,
        "processing_type": request.processing_type
    })
    
    return RequestResponse(
        id=request_id,
        request_id=request_id,
        status="pending",
        message="Request submitted successfully",
        created_at=new_request.created_at
    )

@router.get("/", response_model=List[RequestListItem])
async def list_requests(
    current_user: dict = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100)
):
    logger.info(f"Requests listed for user: {current_user['user_id']}", extra={
        "user_id": current_user["user_id"],
        "skip": skip,
        "limit": limit
    })
    
    requests = request_storage.list_requests(
        user_id=current_user["user_id"],
        skip=skip,
        limit=limit
    )
    
    return [
        RequestListItem(
            id=req.get("id", ""),
            status=req.get("status", "pending"),
            created_at=req.get("created_at", ""),
            processing_type=req.get("processing_type")
        )
        for req in requests
    ]

@router.get("/{request_id}")
async def get_request(
    request_id: str,
    current_user: dict = Depends(get_current_user)
):
    request_data = request_storage.get_request(
        request_id=request_id,
        user_id=current_user["user_id"]
    )
    
    if request_data:
        return {
            "id": request_id,
            "status": request_data.get("status", "pending"),
            "message": "Request found"
        }
    
    return {
        "id": request_id,
        "status": "pending",
        "message": "Request found"
    }