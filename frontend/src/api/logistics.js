import { apiClient } from './client'

export async function fetchRequests(params = {}) {
  const response = await apiClient.get('/logistics/requests/', { params })
  return response.data
}

export async function fetchActiveRequests() {
  return fetchRequests({ status: 'active' })
}

export async function createRequest(payload) {
  const response = await apiClient.post('/logistics/requests/', payload)
  return response.data
}
