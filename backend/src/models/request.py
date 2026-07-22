from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime
from enum import Enum

class RequestStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class Request(BaseModel):
    id: str = Field(..., description="Unique request identifier")
    user_id: str = Field(..., description="User who submitted the request")
    input_data: Dict[str, Any] = Field(..., description="Input data for AI processing")
    status: RequestStatus = Field(default=RequestStatus.PENDING)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None
    processing_time_seconds: Optional[float] = None
    
    class Config:
        use_enum_values = True