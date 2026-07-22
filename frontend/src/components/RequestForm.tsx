'use client'

import { useState } from 'react'

interface RequestFormProps {
  onSubmit: (data: any) => void
  isLoading?: boolean
}

export default function RequestForm({ onSubmit, isLoading = false }: RequestFormProps) {
  const [formData, setFormData] = useState({
    input_text: '',
    processing_type: 'analysis'
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.input_text.trim()) {
      newErrors.input_text = 'Input text is required'
    }
    
    if (formData.input_text.length > 10000) {
      newErrors.input_text = 'Input text must be less than 10,000 characters'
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="input_text" className="block text-sm font-medium text-slate-300 mb-2">
          Input Data
        </label>
        <textarea
          id="input_text"
          name="input_text"
          value={formData.input_text}
          onChange={handleChange}
          rows={4}
          className={`w-full bg-slate-700 border rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
            errors.input_text ? 'border-red-500' : 'border-slate-600'
          }`}
          placeholder="Enter vessel data, coordinates, or analysis query..."
          disabled={isLoading}
        />
        {errors.input_text && (
          <p className="mt-2 text-sm text-red-400">{errors.input_text}</p>
        )}
      </div>

      <div>
        <label htmlFor="processing_type" className="block text-sm font-medium text-slate-300 mb-2">
          Processing Type
        </label>
        <select
          id="processing_type"
          name="processing_type"
          value={formData.processing_type}
          onChange={handleChange}
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isLoading}
        >
          <option value="analysis">Risk Analysis</option>
          <option value="prediction">Route Prediction</option>
          <option value="classification">Threat Classification</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-lg font-medium text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Submit Request
          </>
        )}
      </button>
    </form>
  )
}