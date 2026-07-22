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
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-[1920px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">PRAHARI</h1>
                <p className="text-xs text-slate-400">Maritime Risk Intelligence</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${status?.backend_health === 'healthy' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-slate-300">{status?.backend_health === 'healthy' ? 'System Online' : 'System Offline'}</span>
            </div>
            <div className="text-sm text-slate-400">
              <span className="text-slate-500">Queue:</span> <span className="text-white font-medium">{status?.queue_length || 0}</span>
            </div>
            <div className="text-sm text-slate-400">
              <span className="text-slate-500">Processed:</span> <span className="text-white font-medium">{status?.total_requests_processed || 0}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-[1920px] mx-auto p-4">
        <div className="grid grid-cols-12 gap-4 h-[calc(100vh-80px)]">
          
          {/* Left Sidebar - Controls */}
          <div className="col-span-3 flex flex-col gap-4">
            {/* Tab Navigation */}
            <div className="bg-slate-800 rounded-xl p-1 flex gap-1">
              <button
                onClick={() => setActiveTab('form')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'form'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                Submit Request
              </button>
              <button
                onClick={() => setActiveTab('results')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'results'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                Results
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'history'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                History
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden">
              {activeTab === 'form' && (
                <div className="bg-slate-800 rounded-xl p-4 h-full">
                  <RequestForm onSubmit={handleSubmitRequest} isLoading={isSubmitting} />
                </div>
              )}
              
              {activeTab === 'results' && (
                <div className="h-full overflow-auto">
                  {confirmation && (
                    <div className="mb-4">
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
                <div className="h-full overflow-auto">
                  <HistorySection onSelectRequest={handleSelectRequest} />
                </div>
              )}
            </div>

            {/* Error Display */}
            {error && activeTab === 'form' && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-red-400">Error</p>
                    <p className="text-sm text-red-300 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Center - Map */}
          <div className="col-span-6 rounded-xl overflow-hidden border border-slate-700">
            <MapView vessels={mockVessels} riskScore={mockRiskScore} total_vessels={mockVessels.length} />
          </div>

          {/* Right Sidebar - Status & Risk */}
          <div className="col-span-3 flex flex-col gap-4">
            {/* Risk Score Card */}
            <div className="bg-slate-800 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Risk Assessment</h3>
              <div className="flex items-center justify-center mb-4">
                <div className="relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#334155"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke={mockRiskScore.score >= 80 ? '#ef4444' : mockRiskScore.score >= 50 ? '#f97316' : '#22c55e'}
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${(mockRiskScore.score / 100) * 351.86} 351.86`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-white">{mockRiskScore.score}</span>
                    <span className="text-xs text-slate-400">/ 100</span>
                  </div>
                </div>
              </div>
              <div className="text-center">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                  mockRiskScore.score >= 80 ? 'bg-red-500/20 text-red-400' :
                  mockRiskScore.score >= 50 ? 'bg-orange-500/20 text-orange-400' :
                  'bg-green-500/20 text-green-400'
                }`}>
                  {mockRiskScore.level.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Risk Factors */}
            <div className="bg-slate-800 rounded-xl p-4 flex-1">
              <h3 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Risk Factors</h3>
              <div className="space-y-3">
                {Object.entries(mockRiskScore.factors).map(([factor, score]) => (
                  <div key={factor}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-300">{factor}</span>
                      <span className={`font-medium ${
                        score >= 80 ? 'text-red-400' :
                        score >= 50 ? 'text-orange-400' :
                        'text-green-400'
                      }`}>{score}</span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          score >= 80 ? 'bg-red-500' :
                          score >= 50 ? 'bg-orange-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Dashboard */}
            <div className="bg-slate-800 rounded-xl p-4">
              <StatusDashboard status={status} isLoading={isLoadingStatus} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}