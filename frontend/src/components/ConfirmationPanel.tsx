'use client'

interface ConfirmationPanelProps {
  requestId: string
  status: string
  message: string
  createdAt: string
}

export default function ConfirmationPanel({ 
  requestId, 
  status, 
  message, 
  createdAt 
}: ConfirmationPanelProps) {
  return (
    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-green-400">{message}</h3>
          <div className="mt-2 space-y-1">
            <p className="text-xs text-slate-300">
              <span className="text-slate-500">Request ID:</span>{' '}
              <span className="font-mono text-white">{requestId}</span>
            </p>
            <p className="text-xs text-slate-300">
              <span className="text-slate-500">Status:</span>{' '}
              <span className="capitalize">{status}</span>
            </p>
            <p className="text-xs text-slate-300">
              <span className="text-slate-500">Created:</span>{' '}
              {new Date(createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}