'use client'

import { useState, useEffect } from 'react'
import { requestService } from '../services/api'

interface HistoryItem {
  id: string
  request_id: string
  status: string
  created_at: string
}

interface HistorySectionProps {
  onSelectRequest: (requestId: string) => void
}

export default function HistorySection({ onSelectRequest }: HistorySectionProps) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      setLoading(true)
      const data = await requestService.listRequests(0, 50)
      setHistory(data)
      setError(null)
    } catch (err) {
      setError('Failed to load request history')
      console.error('Error fetching history:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-16 bg-slate-700 rounded-lg"></div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
        <p className="text-sm text-red-400">{error}</p>
        <button 
          onClick={fetchHistory}
          className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
        >
          Retry
        </button>
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-8">
        <svg className="w-12 h-12 text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        <p className="text-sm text-slate-400">No request history available</p>
        <p className="text-xs text-slate-500 mt-1">Submit a request to get started</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Request History</h3>
      
      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {history.map((item) => (
          <div 
            key={item.id}
            className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 cursor-pointer border border-slate-600/50 transition-colors"
            onClick={() => onSelectRequest(item.request_id)}
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white truncate">{item.request_id}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {new Date(item.created_at).toLocaleString()}
              </p>
            </div>
            <span className={`ml-2 px-2 py-1 text-[10px] font-semibold rounded-full ${
              item.status === 'completed' ? 'bg-green-500/20 text-green-400' :
              item.status === 'processing' ? 'bg-yellow-500/20 text-yellow-400' :
              item.status === 'failed' ? 'bg-red-500/20 text-red-400' :
              'bg-slate-500/20 text-slate-400'
            }`}>
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}