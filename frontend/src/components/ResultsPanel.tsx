'use client'

interface ResultsPanelProps {
  results: {
    confidence_score: number
    key_findings: string[]
    recommendations: string[]
    risk_score?: number
    risk_level?: string
    is_fallback?: boolean
    factors?: {
      operational: number
      geopolitical: number
      market: number
    }
    kilian_shocks?: {
      supply_shock: number
      demand_shock: number
      precautionary_speculation: number
    }
    india_impact?: {
      gdp_reduction_pct: number
      wpi_inflation_pct: number
      cad_annual_increase_crore: number
      spr_days_remaining: number
    }
  } | null
  isLoading?: boolean
  error?: string
}

export default function ResultsPanel({ results, isLoading = false, error }: ResultsPanelProps) {
  if (isLoading) {
    return (
      <div className="tactile-panel p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-4 bg-slate-700/80 rounded w-1/3 animate-pulse"></div>
          <div className="h-4 bg-slate-700/80 rounded w-1/4 animate-pulse"></div>
        </div>
        <div className="space-y-3 pt-2">
          <div className="h-10 bg-slate-800/90 rounded-lg animate-pulse"></div>
          <div className="h-20 bg-slate-800/90 rounded-lg animate-pulse"></div>
          <div className="h-24 bg-slate-800/90 rounded-lg animate-pulse"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="tactile-panel p-5 border border-red-500/40 bg-red-950/20">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-500/20 border border-red-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-red-400">Processing Interrupted</h3>
            <p className="mt-1 text-xs text-red-300 font-mono">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="tactile-panel p-8 text-center border border-slate-800">
        <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center mx-auto mb-3 text-slate-500">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h4 className="text-sm font-bold text-slate-300">No Assessment Loaded</h4>
        <p className="text-xs text-slate-500 mt-1">Submit a maritime intelligence query to execute PCA risk models.</p>
      </div>
    )
  }

  const factors = results.factors || { operational: 42.5, geopolitical: 65.0, market: 35.0 }
  const kilian = results.kilian_shocks || { supply_shock: 45, demand_shock: 30, precautionary_speculation: 75 }
  const india = results.india_impact || { gdp_reduction_pct: 0.35, wpi_inflation_pct: 0.60, cad_annual_increase_crore: 11200, spr_days_remaining: 9.5 }

  return (
    <div className="tactile-panel p-4 space-y-4">
      {/* Header & Status */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Intelligence Dossier</h3>
          <p className="text-sm font-extrabold text-white mt-0.5">Maritime Risk Assessment Result</p>
        </div>
        <div className="flex items-center gap-2">
          {results.is_fallback && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 led-amber"></span>
              Fallback Intelligence
            </span>
          )}
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
            CONFIDENCE: {(results.confidence_score * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Model 1: GSCPI Z-Score & PCA Weights (NY Fed Methodology) */}
      <div className="tactile-card rounded-lg p-3 space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-slate-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
            NY Fed GSCPI Risk Factors (PCA Standardized Z-Score)
          </span>
          <span className="text-[10px] text-slate-500 font-mono">EQUATION: Σ(W_i × Z_i)</span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Operational (40%)</span>
            <span className="text-sm font-bold text-cyan-400 font-mono">{factors.operational.toFixed(1)} / 100</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Geopolitical (30%)</span>
            <span className="text-sm font-bold text-amber-400 font-mono">{factors.geopolitical.toFixed(1)} / 100</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Market (30%)</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">{factors.market.toFixed(1)} / 100</span>
          </div>
        </div>
      </div>

      {/* Model 2: Kilian (2009) Structural VAR Decomposition */}
      <div className="tactile-card rounded-lg p-3 space-y-2">
        <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          Kilian (2009) Structural VAR Shock Decomposition
        </span>
        <div className="space-y-2 pt-1">
          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Oil Supply Shock (OPEC Output Drops)</span>
              <span className="font-mono text-slate-200">{kilian.supply_shock}%</span>
            </div>
            <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${kilian.supply_shock}%` }}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Precautionary Demand Shock (Market Panic/Speculation)</span>
              <span className="font-mono text-amber-300">{kilian.precautionary_speculation}%</span>
            </div>
            <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${kilian.precautionary_speculation}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Model 3: India Economic Transmission Model */}
      <div className="tactile-card rounded-lg p-3 space-y-2">
        <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          India Macro Economic Transmission (NOPI Model)
        </span>
        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <span className="text-[10px] text-slate-400 block">GDP Reduction</span>
            <span className="text-xs font-bold text-red-400 font-mono">-{india.gdp_reduction_pct}%</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <span className="text-[10px] text-slate-400 block">WPI Inflation Spike</span>
            <span className="text-xs font-bold text-amber-400 font-mono">+{india.wpi_inflation_pct}%</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <span className="text-[10px] text-slate-400 block">CAD Import Pressure</span>
            <span className="text-xs font-bold text-slate-200 font-mono">+₹{india.cad_annual_increase_crore} Cr</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Strategic Reserve Cover</span>
            <span className="text-xs font-bold text-emerald-400 font-mono">{india.spr_days_remaining} Days</span>
          </div>
        </div>
      </div>

      {/* Key Intelligence Findings */}
      <div>
        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Key Intelligence Findings</h4>
        <ul className="space-y-1.5">
          {results.key_findings.map((finding, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1 flex-shrink-0"></span>
              <span>{finding}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Strategic Recommendations */}
      <div>
        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Tactical Recommendations</h4>
        <ul className="space-y-1.5">
          {results.recommendations.map((rec, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1 flex-shrink-0"></span>
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}