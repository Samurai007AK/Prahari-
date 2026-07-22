from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import random
import hashlib

from ..models.result import Result
from ..middleware.auth import get_current_user
from ..services.request_storage import request_storage
from ..utils.logger import logger

router = APIRouter()

Vessel_KEYWORDS = ["vessel", "tanker", "cargo", "ship", "freight", "fleet", "maritime", "bulk carrier"]
LOCATION_KEYWORDS = ["strait", "panama", "suez", "hormuz", "malacca", "baltic", "mediterranean", "persian gulf", "arabian"]
PROCESSING_TYPES = {
    "analysis": {"base": 0.75, "range": 0.15},
    "prediction": {"base": 0.60, "range": 0.20},
    "classification": {"base": 0.80, "range": 0.10}
}

class ResultResponse(BaseModel):
    id: str
    request_id: str
    confidence_score: float
    key_findings: List[str]
    recommendations: List[str]
    risk_score: Optional[float] = None
    risk_level: Optional[str] = None
    factors: Optional[dict] = None
    kilian_shocks: Optional[dict] = None
    india_impact: Optional[dict] = None
    location_info: Optional[dict] = None
    created_at: datetime

def _seed_from_request(request_id: str) -> int:
    return int(hashlib.md5(request_id.encode()).hexdigest()[:8], 16)

def _calculate_confidence(input_text: str, processing_type: str) -> float:
    config = PROCESSING_TYPES.get(processing_type, PROCESSING_TYPES["analysis"])
    base = config["base"]
    text_range = config["range"]

    length_bonus = min(len(input_text) / 500, 0.10)

    keyword_hits = sum(1 for kw in Vessel_KEYWORDS + LOCATION_KEYWORDS if kw in input_text.lower())
    keyword_bonus = keyword_hits * 0.02

    seed = _seed_from_request(input_text[:20])
    random.seed(seed)
    noise = random.uniform(-0.05, 0.05)

    score = base + length_bonus + keyword_bonus + noise
    return round(max(0.10, min(0.99, score)), 2)

def _generate_findings(input_text: str, processing_type: str) -> List[str]:
    findings = []
    lower_text = input_text.lower()

    if processing_type == "analysis":
        findings.append("Comprehensive data analysis completed with multi-factor correlation")
        if any(loc in lower_text for loc in LOCATION_KEYWORDS):
            findings.append("Geographic risk indicators detected in specified region")
            findings.append("Regional supply chain vulnerabilities identified")
        findings.append("Input data quality assessed as adequate for processing")
    elif processing_type == "prediction":
        findings.append("Predictive model generated based on historical pattern matching")
        if any(v in lower_text for v in Vessel_KEYWORDS):
            findings.append("Maritime traffic forecasts indicate moderate volatility ahead")
        if "tanker" in lower_text or "vessel" in lower_text:
            findings.append("Fleet utilization rates projected within normal operational range")
        findings.append("Seasonal factors incorporated into forecast model")
    elif processing_type == "classification":
        findings.append("Records classified into distinct risk categories")
        if any(v in lower_text for v in Vessel_KEYWORDS):
            findings.append("Vessel entries matched against known fleet profiles")
        if any(loc in lower_text for loc in LOCATION_KEYWORDS):
            findings.append("Route classifications show high-traffic corridor usage")
        findings.append("Anomaly detection flagged no critical outliers")
    else:
        findings.append("General processing completed successfully")
        findings.append("Data patterns analyzed for actionable insights")

    if any(kw in lower_text for kw in ["oil", "crude", "energy", "petroleum"]):
        findings.append("Energy commodity indicators show elevated market activity")
    if any(kw in lower_text for kw in ["sanction", "ofac", "compliance"]):
        findings.append("Compliance screening returned clear status on all entries")

    return findings[:5]

def _generate_recommendations(findings: List[str], input_text: str) -> List[str]:
    recs = []
    lower_text = input_text.lower()

    if any("geographic" in f.lower() or "regional" in f.lower() for f in findings):
        recs.append("Consider diversifying routes to mitigate regional concentration risk")
    if any("maritime" in f.lower() or "vessel" in f.lower() for f in findings):
        recs.append("Update fleet tracking parameters to reflect latest positions")
    if any("energy" in f.lower() or "commodity" in f.lower() for f in findings):
        recs.append("Monitor energy market indices for downstream price impacts")
    if any("compliance" in f.lower() or "sanction" in f.lower() for f in findings):
        recs.append("Maintain audit trail documentation for regulatory review cycles")
    if any("anomaly" in f.lower() or "outlier" in f.lower() for f in findings):
        recs.append("Schedule deeper investigation into flagged anomalies within 48 hours")
    if any("predictive" in f.lower() or "forecast" in f.lower() for f in findings):
        recs.append("Cross-reference predictions with latest intelligence feeds for validation")

    recs.append("Review detailed analysis report for full breakdown")
    recs.append("Set up automated alerts for similar future submissions")

    return recs[:5]

from agents.risk_agent_langgraph import analyze_text_query

@router.get("/{request_id}", response_model=ResultResponse)
async def get_results(
    request_id: str,
    current_user: dict = Depends(get_current_user)
):
    request_data = request_storage.get_request(
        request_id=request_id,
        user_id=current_user["user_id"]
    )

    if not request_data:
        raise HTTPException(status_code=404, detail="Request not found")

    # If background task completed and stored result, use it directly
    if "result" in request_data:
        res = request_data["result"]
        return ResultResponse(
            id=f"result-{request_id[:8]}",
            request_id=request_id,
            confidence_score=res.get("confidence_score", 0.85),
            key_findings=res.get("key_findings", []),
            recommendations=res.get("recommendations", []),
            risk_score=res.get("risk_score"),
            risk_level=res.get("risk_level"),
            factors=res.get("factors"),
            kilian_shocks=res.get("kilian_shocks"),
            india_impact=res.get("india_impact"),
            location_info=res.get("location_info"),
            created_at=datetime.utcnow()
        )

    input_data = request_data.get("input_data", {})
    processing_type = request_data.get("processing_type", "analysis")
    input_text = " ".join(str(v) for v in input_data.values() if isinstance(v, str))

    # Compute via LangGraph AI risk agent
    analysis = analyze_text_query(input_text, processing_type)

    logger.info(f"Results generated for request: {request_id}", extra={
        "user_id": current_user["user_id"],
        "confidence_score": analysis["confidence_score"],
        "processing_type": processing_type
    })

    return ResultResponse(
        id=f"result-{request_id[:8]}",
        request_id=request_id,
        confidence_score=analysis["confidence_score"],
        key_findings=analysis["key_findings"],
        recommendations=analysis["recommendations"],
        risk_score=analysis.get("risk_score"),
        risk_level=analysis.get("risk_level"),
        factors=analysis.get("factors"),
        kilian_shocks=analysis.get("kilian_shocks"),
        india_impact=analysis.get("india_impact"),
        location_info=analysis.get("location_info"),
        created_at=datetime.utcnow()
    )
