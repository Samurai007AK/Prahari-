'use client'

import { useState } from 'react'

interface RequestFormProps {
  onSubmit: (data: any) => void
  isLoading?: boolean
}

const PRESET_SCENARIOS = [
  {
    label: 'Hormuz Disruption',
    type: 'analysis',
    text: 'Analyze crude tanker congestion and elevated geopolitical risk in the Strait of Hormuz due to war-risk insurance premium spikes and port delays.'
  },
  {
    label: 'Red Sea Rerouting',
    type: 'prediction',
    text: 'Predict fleet traffic congestion, vessel transit delays, and crude oil bunker fuel price volatility across Red Sea and Suez Canal shipping lanes.'
  },
  {
    label: 'Sanctions Screening',
    type: 'classification',
    text: 'Screen crude tanker vessel MT Pacific Voyager for OFAC compliance, piracy threats, and regional maritime corridor clearance.'
  }
]

export default function RequestForm({ onSubmit, isLoading = false }: RequestFormProps) {
  const [formData, setFormData] = useState({
    input_text: '',
    processing_type: 'analysis'
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.input_text.trim()) {
      newErrors.input_text = 'Input data or query statement is required'
    }
    
    if (formData.input_text.length > 10000) {
      newErrors.input_text = 'Input payload must be under 10,000 characters'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (validateForm()) {
      onSubmit(formData)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleApplyPreset = (preset: typeof PRESET_SCENARIOS[0]) => {
    setFormData({
      input_text: preset.text,
      processing_type: preset.type
    })
    setErrors({})
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Quick Scenario Presets */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Research Scenario Presets
        </label>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_SCENARIOS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="py-1.5 px-2 rounded-lg text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 shadow-sm transition-all text-center truncate hover:text-white"
            >
              ⚡ {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Data Box */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label htmlFor="input_text" className="block text-sm font-semibold text-slate-200">
            Intelligence Query & Input Payload
          </label>
          <span className="text-xs text-slate-400 font-mono">
            {formData.input_text.length} / 10000
          </span>
        </div>
        <textarea
          id="input_text"
          name="input_text"
          value={formData.input_text}
          onChange={handleChange}
          rows={5}
          className={`w-full inset-input rounded-lg px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/80 resize-none font-mono ${
            errors.input_text ? 'border-red-500/80' : ''
          }`}
          placeholder="Enter vessel coordinates, AIS data, port manifest, or maritime risk query..."
          disabled={isLoading}
        />
        {errors.input_text && (
          <p className="mt-1 text-xs text-red-400 font-medium">{errors.input_text}</p>
        )}
      </div>

      {/* Processing Type Selector */}
      <div>
        <label htmlFor="processing_type" className="block text-sm font-semibold text-slate-200 mb-2">
          Model Engine Methodology
        </label>
        <div className="relative">
          <select
            id="processing_type"
            name="processing_type"
            value={formData.processing_type}
            onChange={handleChange}
            className="w-full inset-input rounded-lg px-4 py-3 text-sm text-slate-100 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/80"
            disabled={isLoading}
          >
            <option value="analysis">Risk Analysis (NY Fed GSCPI Z-Score & PCA)</option>
            <option value="prediction">Route & Disruption Forecasting (Kilian VAR)</option>
            <option value="classification">Threat & Compliance Screening (OFAC/GPR)</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full skeuo-button flex justify-center items-center gap-2 py-3 px-4 rounded-lg font-bold text-sm text-white disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Computing Model Risk Parameters...
          </>
        ) : (
          <>
            <svg className="w-5 h-5 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Execute Risk Intelligence Assessment
          </>
        )}
      </button>
    </form>
  )
}