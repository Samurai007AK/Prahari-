'use client'

interface ResultsPanelProps {
  results: {
    confidence_score: number
    key_findings: string[]
    recommendations: string[]
  } | null
  isLoading?: boolean
  error?: string
}

export default function ResultsPanel({ results, isLoading = false, error }: ResultsPanelProps) {
  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-xl p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-700 rounded w-1/4"></div>
          <div className="space-y-2">
            <div className="h-3 bg-slate-700 rounded w-full"></div>
            <div className="h-3 bg-slate-700 rounded w-5/6"></div>
            <div className="h-3 bg-slate-700 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-medium text-red-400">Error loading results</h3>
            <p className="mt-1 text-sm text-red-300">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 text-center">
        <svg className="w-12 h-12 text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm text-slate-400">No results available</p>
        <p className="text-xs text-slate-500 mt-1">Submit a request to see AI analysis</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-xl p-4 space-y-4">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Processing Results</h3>
      
      {/* Confidence Score */}
      <div className="bg-slate-700/50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-300">Confidence Score</span>
          <span className="text-lg font-bold text-white">
            {(results.confidence_score * 100).toFixed(1)}%
          </span>
        </div>
        <div className="h-2 bg-slate-600 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500" 
            style={{ width: `${results.confidence_score * 100}%` }}
          />
        </div>
      </div>

      {/* Key Findings */}
      <div>
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Findings</h4>
        <ul className="space-y-2">
          {results.key_findings.map((finding, index) => (
            <li key={index} className="flex items-start gap-2 text-sm text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></span>
              {finding}
            </li>
          ))}
        </ul>
      </div>

      {/* Recommendations */}
      <div>
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Recommendations</h4>
        <ul className="space-y-2">
          {results.recommendations.map((recommendation, index) => (
            <li key={index} className="flex items-start gap-2 text-sm text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 flex-shrink-0"></span>
              {recommendation}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}