// Shared TypeScript interfaces for Prahari frontend

export interface RiskScore {
  corridor: string;
  score: number;
  level: 'LOW' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  factors: Record<string, number>;
  timestamp: string;
}

export interface Vessel {
  id: string;
  name: string;
  lat: number;
  lon: number;
  type: 'crude_tanker' | 'lng_carrier' | 'product_tanker';
  status: 'transiting' | 'anchored' | 'docked';
}

export interface ScenarioRequest {
  scenario_type: 'hormuz_closure' | 'opec_cut' | 'red_sea';
  severity: number;
  duration_days: number;
  parameters?: Record<string, number>;
}

export interface PriceImpact {
  brent_before: number;
  brent_after: number;
  wti_before: number;
  wti_after: number;
  price_change_pct: number;
}

export interface CascadeImpacts {
  refinery_stress_pct: number;
  gdp_impact_pct: number;
  inflation_impact_pct: number;
  current_account_impact_bn_usd: number;
  fuel_price_impact_pct: number;
  power_sector_stress_pct: number;
}

export interface ProcurementRecommendation {
  route_id: string;
  route_name: string;
  transit_time_days: number;
  cost_increase_pct: number;
  risk_reduction_pct: number;
  rank: number;
  description: string;
}

export interface ReserveRecommendation {
  drawdown_rate_bbl_day: number;
  current_reserve_days: number;
  days_until_depletion: number;
  replenishment_window_days: number;
  trigger_threshold_pct: number;
  recommendation: string;
}

export interface ScenarioResult {
  risk_score: RiskScore;
  price_impact: PriceImpact;
  cascade_impacts: CascadeImpacts;
  procurement_recommendations: ProcurementRecommendation[];
  reserve_recommendation: ReserveRecommendation;
  response_time_seconds: number;
}

export interface ShipRoute {
  id: string;
  name: string;
  coordinates: [number, number][];
  status: 'active' | 'disrupted' | 'recommended' | 'alternative';
  risk_level: 'low' | 'moderate' | 'high' | 'critical';
}
