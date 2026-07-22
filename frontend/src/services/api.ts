import axios from 'axios'

// For client-side requests, use localhost (browser is outside Docker)
// For server-side requests, use the Docker service name
const getApiBaseUrl = () => {
  if (typeof window === 'undefined') {
    // Server-side rendering - use Docker service name
    return process.env.NEXT_PUBLIC_API_URL || 'http://backend:8000'
  }
  // Client-side rendering - use localhost (browser access)
  return 'http://localhost:8000'
}

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    if (error.response?.status === 503 && !originalRequest._retry) {
      originalRequest._retry = true
      
      const retryCount = originalRequest._retryCount || 0
      if (retryCount < 3) {
        originalRequest._retryCount = retryCount + 1
        const delay = Math.pow(2, retryCount) * 1000
        await new Promise(resolve => setTimeout(resolve, delay))
        return api(originalRequest)
      }
    }
    
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export const healthService = {
  async checkHealth() {
    try {
      const response = await api.get('/health')
      return {
        status: 'healthy',
        data: response.data,
        timestamp: new Date().toISOString()
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      }
    }
  },

  async waitForHealthy(maxWaitTime: number = 30000): Promise<boolean> {
    const startTime = Date.now()
    while (Date.now() - startTime < maxWaitTime) {
      const health = await this.checkHealth()
      if (health.status === 'healthy') {
        return true
      }
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
    return false
  }
}

export const requestService = {
  async createRequest(data: { input_data: any; processing_type: string }) {
    const response = await api.post('/api/requests/', data)
    return response.data
  },

  async getRequest(requestId: string) {
    const response = await api.get(`/api/requests/${requestId}`)
    return response.data
  },

  async listRequests(skip: number = 0, limit: number = 10) {
    const response = await api.get('/api/requests/', {
      params: { skip, limit }
    })
    return response.data
  },

  async getResults(requestId: string) {
    const response = await api.get(`/api/results/${requestId}`)
    return response.data
  },

  async getStatus() {
    const response = await api.get('/api/status/')
    return response.data
  },
}

export default api