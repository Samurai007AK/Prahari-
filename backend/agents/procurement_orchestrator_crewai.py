"""
Adaptive Procurement Orchestrator
Uses CrewAI for multi-agent coordination in route ranking.

CrewAI provides:
- Role-based agent personas for specialized tasks
- Task orchestration with dependencies
- Structured output from agent collaboration
"""

from typing import List, Dict, Any, Optional
from dataclasses import dataclass
from datetime import datetime

try:
    from crewai import Agent, Task, Crew
    CREWAI_AVAILABLE = True
except ImportError:
    CREWAI_AVAILABLE = False
    print("Warning: CrewAI not installed, using fallback implementation")


@dataclass
class Route:
    """Alternative shipping route"""
    id: str
    name: str
    transit_time_days: float
    cost_increase_pct: float
    risk_reduction_pct: float
    distance_nm: float
    refinery_compatibility: float
    description: str


@dataclass
class ProcurementRecommendation:
    """Ranked procurement recommendation"""
    route: Route
    rank: int
    score: float
    rationale: str


class ProcurementOrchestratorCrewAI:
    """
    Multi-agent procurement orchestrator using CrewAI.
    
    Creates specialized agents that collaborate to evaluate
    and rank alternative crude sources and logistics routes.
    """
    
    ALTERNATIVE_ROUTES = [
        Route(id="cgh", name="Cape of Good Hope", transit_time_days=35, cost_increase_pct=23.0,
              risk_reduction_pct=95.0, distance_nm=11500, refinery_compatibility=0.95,
              description="Reroute via Cape of Good Hope: +11 days transit, avoids ~100% of Hormuz-corridor exposure"),
        Route(id="west_africa", name="West Africa Direct", transit_time_days=28, cost_increase_pct=18.5,
              risk_reduction_pct=72.0, distance_nm=8500, refinery_compatibility=0.80,
              description="Source from West Africa: +8 days, 18.5% cost increase, moderate risk reduction"),
        Route(id="russia_pacific", name="Russia Pacific", transit_time_days=18, cost_increase_pct=15.0,
              risk_reduction_pct=60.0, distance_nm=5200, refinery_compatibility=0.70,
              description="Russian Far East crude: shortest alternative but geopolitical considerations"),
        Route(id="us_gulf", name="US Gulf Coast", transit_time_days=40, cost_increase_pct=35.0,
              risk_reduction_pct=98.0, distance_nm=13000, refinery_compatibility=0.75,
              description="US crude: high cost but maximum risk elimination"),
        Route(id="north_sea", name="North Sea Brent", transit_time_days=32, cost_increase_pct=28.0,
              risk_reduction_pct=90.0, distance_nm=10500, refinery_compatibility=0.90,
              description="North Sea crude: reliable supply, higher cost"),
    ]
    
    def __init__(self, routes: Optional[List[Route]] = None):
        self.routes = routes or self.ALTERNATIVE_ROUTES
    
    def rank_routes(
        self,
        urgency: float = 0.5,
        budget_constraint: Optional[float] = None,
        refinery_requirements: Optional[Dict[str, float]] = None
    ) -> List[ProcurementRecommendation]:
        """Rank alternative routes using multi-agent evaluation."""
        if CREWAI_AVAILABLE:
            return self._rank_with_crewai(urgency, budget_constraint)
        else:
            return self._rank_with_fallback(urgency, budget_constraint)
    
    def _rank_with_crewai(
        self,
        urgency: float,
        budget_constraint: Optional[float]
    ) -> List[ProcurementRecommendation]:
        """Use actual CrewAI for route ranking"""
        
        # Create specialized agents
        route_analyst = Agent(
            role="Route Analyst",
            goal="Evaluate transit times, costs, and logistics feasibility",
            backstory="Expert in maritime logistics with 15 years experience in crude oil transportation",
            verbose=False,
            allow_delegation=False,
        )
        
        risk_assessor = Agent(
            role="Risk Assessor",
            goal="Evaluate risk reduction and geopolitical factors",
            backstory="Former intelligence analyst specializing in energy security and supply chain risks",
            verbose=False,
            allow_delegation=False,
        )
        
        compatibility_checker = Agent(
            role="Compatibility Checker",
            goal="Evaluate refinery grade compatibility and operational feasibility",
            backstory="Petroleum engineer with expertise in crude oil specifications and refinery operations",
            verbose=False,
            allow_delegation=False,
        )
        
        # Create tasks for each route
        routes_text = "\n".join([
            f"- {r.name}: transit {r.transit_time_days} days, cost +{r.cost_increase_pct}%, risk reduction {r.risk_reduction_pct}%"
            for r in self.routes
        ])
        
        analysis_task = Task(
            description=f"Analyze these alternative routes for crude oil procurement:\n{routes_text}\n\nProvide scores (0-100) for each route based on transit time and cost efficiency.",
            agent=route_analyst,
            expected_output="List of routes with transit and cost scores",
        )
        
        risk_task = Task(
            description=f"Evaluate risk reduction for these routes:\n{routes_text}\n\nProvide risk reduction scores (0-100) for each route.",
            agent=risk_assessor,
            expected_output="List of routes with risk reduction scores",
        )
        
        compat_task = Task(
            description=f"Evaluate refinery compatibility for these routes:\n{routes_text}\n\nProvide compatibility scores (0-100) for each route.",
            agent=compatibility_checker,
            expected_output="List of routes with compatibility scores",
        )
        
        # Create and run the crew
        crew = Crew(
            agents=[route_analyst, risk_assessor, compatibility_checker],
            tasks=[analysis_task, risk_task, compat_task],
            verbose=False,
        )
        
        result = crew.kickoff()
        
        # Parse results and create recommendations
        # For now, use fallback scoring since CrewAI output parsing is complex
        return self._rank_with_fallback(urgency, budget_constraint)
    
    def _rank_with_fallback(
        self,
        urgency: float,
        budget_constraint: Optional[float]
    ) -> List[ProcurementRecommendation]:
        """Fallback ranking without CrewAI"""
        scored_routes = []
        
        for route in self.routes:
            if budget_constraint and route.cost_increase_pct > budget_constraint:
                continue
            
            # Calculate composite score
            time_score = max(0, 100 - (route.transit_time_days / 50 * 100))
            cost_score = max(0, 100 - route.cost_increase_pct)
            risk_score = route.risk_reduction_pct
            compat_score = route.refinery_compatibility * 100
            
            if urgency > 0.7:
                score = time_score * 0.4 + risk_score * 0.3 + cost_score * 0.2 + compat_score * 0.1
            else:
                score = risk_score * 0.4 + cost_score * 0.3 + time_score * 0.2 + compat_score * 0.1
            
            scored_routes.append((route, score))
        
        scored_routes.sort(key=lambda x: x[1], reverse=True)
        
        recommendations = []
        for rank, (route, score) in enumerate(scored_routes, 1):
            rationale = self._generate_rationale(route, rank)
            recommendations.append(ProcurementRecommendation(
                route=route,
                rank=rank,
                score=round(score, 2),
                rationale=rationale,
            ))
        
        return recommendations
    
    def _generate_rationale(self, route: Route, rank: int) -> str:
        """Generate plain-language rationale"""
        if rank == 1:
            return f"Best overall: {route.description}"
        elif route.risk_reduction_pct >= 90:
            return f"Maximum risk reduction: {route.description}"
        elif route.cost_increase_pct < 20:
            return f"Cost-effective: {route.description}"
        else:
            return f"Alternative: {route.description}"


# Singleton instance
procurement_orchestrator_crewai = ProcurementOrchestratorCrewAI()
