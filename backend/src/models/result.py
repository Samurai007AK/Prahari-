from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime

class Result(BaseModel):
    id: str = Field(..., description="Unique result identifier")
    request_id: str = Field(..., description="Associated request identifier")
    confidence_score: float = Field(..., ge=0.0, le=1.0, description="Confidence score (0-1)")
    key_findings: List[str] = Field(default_factory=list, description="Key findings from analysis")
    recommendations: List[str] = Field(default_factory=list, description="Actionable recommendations")
    raw_output: Optional[Dict[str, Any]] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        use_enum_values = True