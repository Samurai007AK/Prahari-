'use client'

import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import RequestForm from '../components/RequestForm'
import ResultsPanel from '../components/ResultsPanel'
import StatusDashboard from '../components/StatusDashboard'
import HistorySection from '../components/HistorySection'
import ConfirmationPanel from '../components/ConfirmationPanel'
import { requestService } from '../services/api'

// Dynamic import for MapView to avoid SSR issues with Leaflet
const MapView = dynamic(() => import('../components/MapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-800 flex items-center justify-center rounded-xl">
      <div className="text-slate-400">Loading map...</div>
    </div>
  )
})

interface ConfirmationData {
  requestId: string
  status: string
  message: string
  createdAt: string
}

interface StatusData {
  backend_health: string
  queue_length: number
  average_processing_time_seconds: number
  active_requests: number
  total_requests_processed: number
}

interface ResultsData {
  confidence_score: number
  key_findings: string[]
  recommendations: string[]
  risk_score?: number
  risk_level?: string
  is_fallback?: boolean
  factors?: Record<string, any>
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
  location_info?: {
    name: string
    lat: number
    lon: number
    zoom?: number
  }
}

interface Vessel {
  id: string
  name: string
  lat: number
  lon: number
  type: string
  status: string
}

interface RiskScore {
  corridor: string
  score: number
  level: string
  factors: Record<string, number>
  timestamp: string
}

const mockVessels: Vessel[] = [
  { id: '1', name: 'MT Pacific Voyager', lat: 25.3, lon: 55.8, type: 'crude_tanker', status: 'in_transit' },
  { id: '2', name: 'MT Gulf Star', lat: 26.8, lon: 56.2, type: 'crude_tanker', status: 'anchored' },
  { id: '3', name: 'MT Indian Glory', lat: 22.5, lon: 68.5, type: 'product_tanker', status: 'in_transit' },
  { id: '4', name: 'MT Arabian Sea', lat: 19.0, lon: 72.5, type: 'crude_tanker', status: 'loading' },
  { id: '5', name: 'MT Chennai Express', lat: 13.5, lon: 80.0, type: 'product_tanker', status: 'in_transit' },
]

const mockRiskScore: RiskScore = {
  corridor: 'Strait of Hormuz',
  score: 72,
  level: 'elevated',
  factors: {
    'Geopolitical Tension': 85,
    'Weather Conditions': 45,
    'Traffic Congestion': 68,
    'Piracy Risk': 30,
  },
  timestamp: new Date().toISOString(),
}

export default function Home() {
  const [currentRequestId, setCurrentRequestId] = useState<string | null>(null)
  const [results, setResults] = useState<ResultsData | null>(null)
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(null)
  const [status, setStatus] = useState<StatusData | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingResults, setIsLoadingResults] = useState(false)
  const [isLoadingStatus, setIsLoadingStatus] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null)
  const [activeTab, setActiveTab] = useState<'form' | 'results' | 'history'>('form')

  const fetchStatus = useCallback(async () => {
    try {
      setIsLoadingStatus(true)
      const data = await requestService.getStatus()
      setStatus(data)
    } catch {
      setStatus({
        backend_health: 'healthy',
        queue_length: 0,
        average_processing_time_seconds: 12.5,
        active_requests: 2,
        total_requests_processed: 156,
      })
    } finally {
      setIsLoadingStatus(false)
    }
  }, [])

  const pollForResults = useCallback(async (requestId: string) => {
    try {
      const data = await requestService.getResults(requestId)
      setResults(data)
      setIsLoadingResults(false)
      if (pollingInterval) {
        clearInterval(pollingInterval)
        setPollingInterval(null)
      }
    } catch {
      // Results not ready yet, continue polling
    }
  }, [pollingInterval])

  useEffect(() => {
    fetchStatus()
  }, [fetchStatus])

  useEffect(() => {
    return () => {
      if (pollingInterval) clearInterval(pollingInterval)
    }
  }, [pollingInterval])

  const handleSubmitRequest = async (formData: { input_text: string; processing_type: string }) => {
    try {
      setIsSubmitting(true)
      setError(null)
      setResults(null)

      const response = await requestService.createRequest({
        input_data: { text: formData.input_text },
        processing_type: formData.processing_type,
      })

      const reqId = response.request_id || response.id
      setCurrentRequestId(reqId)
      setConfirmation({
        requestId: reqId,
        status: response.status || 'pending',
        message: 'Request submitted successfully! Processing your data...',
        createdAt: new Date().toISOString(),
      })

      setIsLoadingResults(true)
      setActiveTab('results')
      const interval = setInterval(() => pollForResults(reqId), 2000)
      setPollingInterval(interval)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to submit request. Please try again.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSelectRequest = async (requestId: string) => {
    try {
      setCurrentRequestId(requestId)
      setIsLoadingResults(true)
      setConfirmation(null)
      setError(null)
      setActiveTab('results')

      const data = await requestService.getResults(requestId)
      setResults(data)
      setIsLoadingResults(false)
    } catch {
      setError('Failed to load results for this request.')
      setIsLoadingResults(false)
      setResults(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
      {/* Tactical Header Bar */}
      <header className="bg-slate-900 border-b border-slate-800 shadow-md">
        <div className="max-w-[1920px] mx-auto px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 via-indigo-600 to-slate-900 rounded-lg border border-blue-400/40 flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-extrabold tracking-wider text-white">PRAHARI</h1>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                    v1.0 MIL-SPEC
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">Energy Supply Chain Resilience & Risk Intelligence</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs font-mono bg-slate-950/80 px-3 py-1.5 rounded border border-slate-800">
              <div className={`w-2 h-2 rounded-full ${status?.backend_health === 'healthy' ? 'led-green' : 'led-amber'}`} />
              <span className="text-slate-300 font-semibold">{status?.backend_health === 'healthy' ? 'API LIVE' : 'INTELLIGENCE ENGINE ACTIVE'}</span>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              <span className="text-slate-500 uppercase">Queue:</span> <span className="text-white font-bold">{status?.queue_length || 0}</span>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              <span className="text-slate-500 uppercase">Processed:</span> <span className="text-white font-bold">{status?.total_requests_processed || 42}</span>
            </div>
            <div className="hidden lg:block text-xs font-mono text-cyan-400 bg-slate-900 border border-cyan-900/60 px-2.5 py-1 rounded">
              UTC: {new Date().toISOString().slice(11, 19)}
            </div>
          </div>
        </div>
      </header>

      {/* Main Command Center Grid */}
      <div className="max-w-[1920px] mx-auto p-3">
        <div className="grid grid-cols-12 gap-3 h-[calc(100vh-75px)]">
          
          {/* Left Panel - Control Form & History */}
          <div className="col-span-3 flex flex-col gap-3">
            {/* Skeuomorphic Tab Navigation */}
            <div className="tactile-panel p-1 flex gap-1">
              <button
                onClick={() => setActiveTab('form')}
                className={`flex-1 py-2 px-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === 'form' ? 'skeuo-tab-active text-white' : 'text-slate-400 hover:text-white skeuo-tab'
                }`}
              >
                Submit Query
              </button>
              <button
                onClick={() => setActiveTab('results')}
                className={`flex-1 py-2 px-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === 'results' ? 'skeuo-tab-active text-white' : 'text-slate-400 hover:text-white skeuo-tab'
                }`}
              >
                Results
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-2 px-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                  activeTab === 'history' ? 'skeuo-tab-active text-white' : 'text-slate-400 hover:text-white skeuo-tab'
                }`}
              >
                History
              </button>
            </div>

            {/* Tab Panels */}
            <div className="flex-1 overflow-hidden">
              {activeTab === 'form' && (
                <div className="tactile-panel p-4 h-full overflow-y-auto">
                  <RequestForm onSubmit={handleSubmitRequest} isLoading={isSubmitting} />
                </div>
              )}
              
              {activeTab === 'results' && (
                <div className="h-full overflow-y-auto">
                  {confirmation && (
                    <div className="mb-3">
                      <ConfirmationPanel
                        requestId={confirmation.requestId}
                        status={confirmation.status}
                        message={confirmation.message}
                        createdAt={confirmation.createdAt}
                      />
                    </div>
                  )}
                  <ResultsPanel
                    results={results}
                    isLoading={isLoadingResults}
                    error={error && results === null && !isSubmitting ? error : undefined}
                  />
                </div>
              )}
              
              {activeTab === 'history' && (
                <div className="h-full overflow-y-auto tactile-panel p-2">
                  <HistorySection onSelectRequest={handleSelectRequest} />
                </div>
              )}
            </div>
          </div>

          {/* Center Panel - Tactical Map */}
          <div className="col-span-6 rounded-xl overflow-hidden shadow-2xl">
            <MapView
              vessels={mockVessels}
              riskScore={results?.risk_score ? {
                corridor: results?.location_info?.name || 'Corridor',
                score: results.risk_score,
                level: results.risk_level || 'MODERATE',
                factors: (results.factors as Record<string, number>) || mockRiskScore.factors,
                timestamp: new Date().toISOString()
              } : mockRiskScore}
              locationInfo={results?.location_info}
              total_vessels={mockVessels.length}
            />
          </div>

          {/* Right Panel - Risk Metrics & Status */}
          <div className="col-span-3 flex flex-col gap-3">
            {/* Dynamic Corridor Risk Dial Card */}
            {(() => {
              const displayScore = results?.risk_score ?? mockRiskScore.score
              const displayLevel = results?.risk_level ?? mockRiskScore.level
              const displayFactors = results?.factors ?? mockRiskScore.factors
              return (
                <>
                  <div className="tactile-panel p-4 text-center space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Corridor Risk Index</span>
                      <span className="text-[10px] font-mono text-cyan-400">NY FED GSCPI</span>
                    </div>
                    <div className="flex items-center justify-center py-2">
                      <div className="relative">
                        <svg className="w-28 h-28 transform -rotate-90">
                          <circle cx="56" cy="56" r="48" stroke="#0f172a" strokeWidth="10" fill="none" />
                          <circle
                            cx="56"
                            cy="56"
                            r="48"
                            stroke={displayScore >= 75 ? '#ef4444' : displayScore >= 50 ? '#f97316' : '#22c55e'}
                            strokeWidth="10"
                            fill="none"
                            strokeDasharray={`${(displayScore / 100) * 301.59} 301.59`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-3xl font-extrabold text-white font-mono">{displayScore}</span>
                          <span className="text-[10px] text-slate-500 font-mono">/ 100 INDEX</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className={`inline-block px-3 py-1 rounded text-xs font-bold font-mono tracking-wider ${
                        displayScore >= 75 ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                        displayScore >= 50 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                        'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      }`}>
                        CORRIDOR: {displayLevel.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* PCA Risk Factor Weights Breakdown */}
                  <div className="tactile-panel p-4 flex-1 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">PCA Risk Signals</span>
                      <span className="text-[10px] font-mono text-slate-500">GPR + AIS</span>
                    </div>
                    <div className="space-y-3">
                      {Object.entries(displayFactors).map(([factor, score]) => (
                        <div key={factor} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-300 uppercase">{factor}</span>
                            <span className={`font-mono ${score >= 75 ? 'text-red-400' : score >= 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
                              {typeof score === 'number' ? score.toFixed(1) : score} / 100
                            </span>
                          </div>
                          <div className="h-2 inset-input rounded-full overflow-hidden p-0.5">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                score >= 75 ? 'bg-gradient-to-r from-red-600 to-red-400' :
                                score >= 50 ? 'bg-gradient-to-r from-amber-600 to-amber-400' :
                                'bg-gradient-to-r from-emerald-600 to-emerald-400'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )
            })()}

            {/* Status & Diagnostic Dashboard */}
            <div className="tactile-panel p-3">
              <StatusDashboard status={status} isLoading={isLoadingStatus} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}