"""
Strategic Reserve Optimisation Agent
Models optimal SPR drawdown schedules against supply gap forecasts.

India's Strategic Petroleum Reserves:
- Capacity: ~9.5 days of national consumption
- Daily consumption: ~5.2 million bbl
- Located at: Visakhapatnam, Mangalore, Padur

Provides decision support under time pressure.
"""

from typing import Dict, Any, Optional
from dataclasses import dataclass
from datetime import datetime, timedelta


@dataclass
class ReserveStatus:
    """Current SPR status"""
    capacity_days: float
    current_level_pct: float
    daily_consumption_bbl: float
    current_drawdown_bbl_day: float
    last_updated: str


@dataclass
class DrawdownRecommendation:
    """SPR drawdown recommendation"""
    drawdown_rate_bbl_day: float
    duration_days: float
    trigger_threshold_pct: float
    days_until_depletion: float
    replenishment_window_days: int
    rationale: str
    urgency: str  # LOW, MEDIUM, HIGH, CRITICAL


class ReserveOptimiserAgent:
    """
    Strategic Reserve Optimisation Agent.
    
    Calculates optimal SPR drawdown schedules considering:
    - Supply gap magnitude and duration
    - Refinery demand curves
    - Replenishment window estimates
    - Minimum strategic reserve thresholds
    
    Based on India's actual SPR capacity: ~9.5 days consumption cover.
    """
    
    # India's SPR parameters
    DEFAULT_SPR = {
        "capacity_days": 9.5,
        "daily_consumption_bbl": 5_2000_00,
        "current_level_pct": 100.0,
        "min_reserve_pct": 20.0,  # Never go below 20%
    }
    
    # Drawdown rate tiers
    DRAWDOWN_TIERS = {
        "conservative": 0.3,   # 30% of gap
        "moderate": 0.5,       # 50% of gap
        "aggressive": 0.7,     # 70% of gap
        "emergency": 0.9,      # 90% of gap
    }
    
    def __init__(self, spr_config: Optional[Dict[str, float]] = None):
        self.spr = spr_config or self.DEFAULT_SPR
    
    def calculate_drawdown(
        self,
        supply_gap_bbl_day: float,
        expected_duration_days: int,
        urgency: str = "high"
    ) -> DrawdownRecommendation:
        """
        Calculate optimal SPR drawdown schedule.
        
        Args:
            supply_gap_bbl_day: Daily supply shortfall
            expected_duration_days: Expected disruption duration
            urgency: LOW, MEDIUM, HIGH, CRITICAL
        """
        # Get drawdown multiplier based on urgency
        tier = self.DRAWDOWN_TIERS.get(urgency.lower(), 0.5)
        
        # Calculate recommended drawdown rate
        recommended_drawdown = supply_gap_bbl_day * tier
        
        # Cap at available reserve
        max_drawdown = self._calculate_max_drawdown()
        actual_drawdown = min(recommended_drawdown, max_drawdown)
        
        # Calculate days until depletion
        current_volume_bbl = self._get_current_volume()
        days_until_depletion = current_volume_bbl / actual_drawdown if actual_drawdown > 0 else float('inf')
        
        # Determine trigger threshold
        trigger_threshold = self._calculate_trigger_threshold(urgency)
        
        # Calculate replenishment window
        replenishment_days = self._estimate_replenishment_window(expected_duration_days)
        
        # Generate rationale
        rationale = self._generate_rationale(
            actual_drawdown, days_until_depletion, 
            replenishment_days, urgency
        )
        
        return DrawdownRecommendation(
            drawdown_rate_bbl_day=round(actual_drawdown),
            duration_days=round(min(days_until_depletion, expected_duration_days * 1.2), 1),
            trigger_threshold_pct=trigger_threshold,
            days_until_depletion=round(days_until_depletion, 1),
            replenishment_window_days=replenishment_days,
            rationale=rationale,
            urgency=urgency.upper(),
        )
    
    def _calculate_max_drawdown(self) -> float:
        """Calculate maximum safe drawdown rate"""
        current_volume = self._get_current_volume()
        min_reserve = self.spr["daily_consumption_bbl"] * 2  # Keep 2 days minimum
        
        available_volume = current_volume - min_reserve
        # Don't deplete faster than 3x normal consumption
        max_rate = self.spr["daily_consumption_bbl"] * 3
        
        return min(max_rate, available_volume) if available_volume > 0 else 0
    
    def _get_current_volume(self) -> float:
        """Get current SPR volume in barrels"""
        capacity_bbl = self.spr["daily_consumption_bbl"] * self.spr["capacity_days"]
        return capacity_bbl * (self.spr["current_level_pct"] / 100)
    
    def _calculate_trigger_threshold(self, urgency: str) -> float:
        """Calculate when to trigger drawdown"""
        thresholds = {
            "LOW": 30.0,
            "MEDIUM": 50.0,
            "HIGH": 70.0,
            "CRITICAL": 85.0,
        }
        return thresholds.get(urgency.upper(), 50.0)
    
    def _estimate_replenishment_window(self, disruption_days: int) -> int:
        """
        Estimate days to replenish reserves after disruption.
        
        Based on typical tanker transit times and port turnaround:
        - Cape of Good Hope route: ~45 days
        - Alternative sources: ~30-40 days
        """
        # Add buffer for procurement and logistics
        return disruption_days + 15
    
    def _generate_rationale(
        self, drawdown: float, days_left: float, 
        replenish_days: int, urgency: str
    ) -> str:
        """Generate plain-language rationale"""
        drawdown_mmbbl = drawdown / 1_000_000
        
        if urgency.upper() == "CRITICAL":
            return (
                f"Initiate emergency SPR drawdown at {drawdown_mmbbl:.1f}M bbl/day. "
                f"Reserve depletes in {days_left:.1f} days. "
                f"Target replenishment by Day {replenish_days}."
            )
        elif urgency.upper() == "HIGH":
            return (
                f"Recommended high-rate drawdown at {drawdown_mmbbl:.1f}M bbl/day. "
                f"Reserve depletes in {days_left:.1f} days. "
                f"Begin procurement for replenishment by Day {replenish_days}."
            )
        else:
            return (
                f"Moderate drawdown at {drawdown_mmbbl:.1f}M bbl/day recommended. "
                f"Reserve depletes in {days_left:.1f} days."
            )


# Singleton instance for demo
reserve_agent = ReserveOptimiserAgent()
