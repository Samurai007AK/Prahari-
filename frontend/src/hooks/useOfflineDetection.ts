import { useState, useEffect, useCallback } from 'react'

interface OfflineStatus {
  isOffline: boolean
  lastOnlineTime: Date | null
  cachedDataAvailable: boolean
}

export function useOfflineDetection() {
  const [status, setStatus] = useState<OfflineStatus>({
    isOffline: false,
    lastOnlineTime: null,
    cachedDataAvailable: false
  })

  const updateOnlineStatus = useCallback(() => {
    const isOffline = !navigator.onLine
    setStatus(prev => ({
      ...prev,
      isOffline,
      lastOnlineTime: isOffline ? prev.lastOnlineTime : new Date()
    }))
  }, [])

  useEffect(() => {
    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)
    
    updateOnlineStatus()
    
    return () => {
      window.removeEventListener('online', updateOnlineStatus)
      window.removeEventListener('offline', updateOnlineStatus)
    }
  }, [updateOnlineStatus])

  const getCachedData = useCallback((key: string) => {
    try {
      const cached = localStorage.getItem(`cache_${key}`)
      if (cached) {
        const data = JSON.parse(cached)
        const age = Date.now() - data.timestamp
        const maxAge = 24 * 60 * 60 * 1000
        
        if (age < maxAge) {
          setStatus(prev => ({ ...prev, cachedDataAvailable: true }))
          return data.value
        }
      }
    } catch (error) {
      console.error('Error reading cached data:', error)
    }
    return null
  }, [])

  const setCachedData = useCallback((key: string, value: any) => {
    try {
      localStorage.setItem(`cache_${key}`, JSON.stringify({
        value,
        timestamp: Date.now()
      }))
    } catch (error) {
      console.error('Error caching data:', error)
    }
  }, [])

  return {
    ...status,
    getCachedData,
    setCachedData
  }
}