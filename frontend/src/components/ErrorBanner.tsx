'use client';

import { AlertTriangle, X } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
  severity: 'error' | 'warning' | 'info';
}

const severityStyles = {
  error: 'bg-red-500/20 border-red-500/50 text-red-300',
  warning: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300',
  info: 'bg-blue-500/20 border-blue-500/50 text-blue-300',
};

const iconStyles = {
  error: 'text-red-400',
  warning: 'text-yellow-400',
  info: 'text-blue-400',
};

export default function ErrorBanner({ message, onDismiss, severity }: ErrorBannerProps) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-lg border animate-slide-in ${severityStyles[severity]}`}
    >
      <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${iconStyles[severity]}`} />
      <p className="flex-1 text-sm">{message}</p>
      <button
        onClick={onDismiss}
        className="flex-shrink-0 p-1 hover:bg-white/10 rounded transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
