from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class SystemStatus(BaseModel):
    id: str = Field(default="system", description="System status identifier")
    backend_health: str = Field(default="healthy", description="Backend health status")
    queue_length: int = Field(default=0, description="Current queue length")
    average_processing_time_seconds: float = Field(default=0.0, description="Average processing time")
    active_requests: int = Field(default=0, description="Number of active requests")
    total_requests_processed: int = Field(default=0, description="Total requests processed")
    last_updated: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        use_enum_values = True