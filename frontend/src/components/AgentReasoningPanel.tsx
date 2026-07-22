'use client';

import { useState, useEffect } from 'react';
import { Brain, ChevronDown, ChevronUp, Zap, Radio } from 'lucide-react';

interface AgentReasoningPanelProps {
  reasoningSteps: string[];
  agentTraces: Record<string, any>;
  isVisible: boolean;
  isStreaming: boolean;
}

export default function AgentReasoningPanel({
  reasoningSteps,
  agentTraces,
  isVisible,
  isStreaming,
}: AgentReasoningPanelProps) {
  const [displayedSteps, setDisplayedSteps] = useState<string[]>([]);
  const [tracesExpanded, setTracesExpanded] = useState(false);

  useEffect(() => {
    if (!isStreaming) {
      setDisplayedSteps(reasoningSteps);
      return;
    }

    setDisplayedSteps([]);
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < reasoningSteps.length) {
        setDisplayedSteps((prev) => [...prev, reasoningSteps[idx]]);
        idx++;
      } else {
        clearInterval(interval);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [reasoningSteps, isStreaming]);

  if (!isVisible) return null;

  return (
    <div className="glass rounded-xl p-5 max-h-[400px] overflow-y-auto">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="w-5 h-5 text-purple-400" />
        <h3 className="text-sm font-semibold text-white">AI Agent Reasoning</h3>
        {isStreaming && (
          <span className="ml-auto flex items-center gap-1 text-xs text-purple-400">
            <Radio className="w-3 h-3 animate-pulse" />
            streaming
          </span>
        )}
      </div>

      <div className="space-y-3">
        {displayedSteps.map((step, i) => (
          <div
            key={i}
            className="flex items-start gap-3 animate-fade-in-up"
          >
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold">
              {i + 1}
            </span>
            <div className="flex items-start gap-2 flex-1">
              <Zap className="w-3.5 h-3.5 text-yellow-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-300 leading-relaxed">{step}</p>
            </div>
          </div>
        ))}

        {isStreaming && displayedSteps.length < reasoningSteps.length && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            processing next step...
          </div>
        )}
      </div>

      {agentTraces && Object.keys(agentTraces).length > 0 && (
        <div className="mt-4 border-t border-gray-700 pt-3">
          <button
            onClick={() => setTracesExpanded(!tracesExpanded)}
            className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-300 transition-colors"
          >
            {tracesExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            Agent Metadata
          </button>

          {tracesExpanded && (
            <div className="mt-3 space-y-2 text-xs font-mono text-gray-400">
              {Object.entries(agentTraces).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-gray-500">{key}</span>
                  <span className="text-gray-300">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
