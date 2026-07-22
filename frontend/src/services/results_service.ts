import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const resultsService = {
  async getResults(requestId: string) {
    const response = await api.get(`/api/results/${requestId}`)
    return response.data
  },

  async getResultsHistory(userId: string) {
    const response = await api.get(`/api/results/history/${userId}`)
    return response.data
  },
}

export default resultsService