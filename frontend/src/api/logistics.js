import { apiClient } from './client'

export async function fetchNurseDashboard() {
  const response = await apiClient.get('/logistics/requests/dashboard/')
  return response.data
}

export async function fetchRequests(params = {}) {
  const response = await apiClient.get('/logistics/requests/', { params })
  return response.data
}

export async function fetchActiveRequests() {
  return fetchRequests({ status: 'active' })
}

export async function fetchCompletedRequests() {
  return fetchRequests({ status: 'completed' })
}

export async function createRequest(payload) {
  const response = await apiClient.post('/logistics/requests/', payload)
  return response.data
}
