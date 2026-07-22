'use client'

interface StatusDashboardProps {
  status: {
    backend_health: string
    queue_length: number
    average_processing_time_seconds: number
    active_requests: number
    total_requests_processed: number
  } | null
  isLoading?: boolean
}

export default function StatusDashboard({ status, isLoading = false }: StatusDashboardProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="animate-pulse">
          <div className="h-3 bg-slate-700 rounded w-1/3 mb-3"></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="h-14 bg-slate-700 rounded"></div>
            <div className="h-14 bg-slate-700 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!status) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-slate-400">Status information unavailable</p>
      </div>
    )
  }

  const getHealthColor = (health: string) => {
    switch (health.toLowerCase()) {
      case 'healthy':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'degraded':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'unhealthy':
        return 'bg-red-500/20 text-red-400 border-red-500/30'
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    }
  }

  const estimatedWaitTime = status.queue_length * status.average_processing_time_seconds

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">System Status</h3>
      
      <div className="grid grid-cols-2 gap-2">
        <div className={`p-2 rounded-lg border ${getHealthColor(status.backend_health)}`}>
          <p className="text-[10px] font-medium opacity-70">Health</p>
          <p className="text-sm font-bold capitalize">{status.backend_health}</p>
        </div>
        
        <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
          <p className="text-[10px] font-medium opacity-70">Queue</p>
          <p className="text-sm font-bold">{status.queue_length}</p>
        </div>
        
        <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30">
          <p className="text-[10px] font-medium opacity-70">Avg Time</p>
          <p className="text-sm font-bold">{status.average_processing_time_seconds.toFixed(1)}s</p>
        </div>
        
        <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
          <p className="text-[10px] font-medium opacity-70">Active</p>
          <p className="text-sm font-bold">{status.active_requests}</p>
        </div>
      </div>
      
      <div className="flex justify-between items-center pt-2 border-t border-slate-700">
        <p className="text-[10px] text-slate-500">
          Processed: <span className="text-slate-300">{status.total_requests_processed}</span>
        </p>
        <p className="text-[10px] text-slate-500">
          Wait: <span className="text-slate-300">{estimatedWaitTime.toFixed(1)}s</span>
        </p>
      </div>
    </div>
  )
}