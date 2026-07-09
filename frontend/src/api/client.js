import axios from 'axios'
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from './tokens'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

let refreshPromise = null

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    throw new Error('No refresh token available.')
  }

  const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
    refresh: refreshToken,
  })

  const access = response.data.access
  const nextRefresh = response.data.refresh

  setAccessToken(access)
  if (nextRefresh) {
    setRefreshToken(nextRefresh)
  }

  return access
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isUnauthorized = error.response?.status === 401
    const isRefreshRequest = originalRequest?.url?.includes('/auth/refresh/')
    const isLoginRequest = originalRequest?.url?.includes('/auth/login/')

    if (!isUnauthorized || originalRequest._retry || isRefreshRequest || isLoginRequest) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null
        })
      }

      const accessToken = await refreshPromise
      originalRequest.headers.Authorization = `Bearer ${accessToken}`
      return apiClient(originalRequest)
    } catch (refreshError) {
      clearAuthSession()
      return Promise.reject(refreshError)
    }
  },
)

export function getErrorMessage(error, fallback = 'Something went wrong.') {
  const data = error?.response?.data
  if (!data) return fallback

  if (typeof data.message === 'string') return data.message
  if (typeof data.detail === 'string') return data.detail

  if (data.errors) {
    if (typeof data.errors === 'string') return data.errors

    const firstKey = Object.keys(data.errors)[0]
    const firstError = data.errors[firstKey]
    if (Array.isArray(firstError)) return firstError[0]
    if (typeof firstError === 'string') return firstError
  }

  return fallback
}
