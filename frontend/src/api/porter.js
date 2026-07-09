import { apiClient } from './client'

export async function fetchPorterTasks(params = {}) {
  const response = await apiClient.get('/logistics/porter/requests/', { params })
  return response.data
}

export async function fetchOpenPorterTasks() {
  return fetchPorterTasks({ status: 'open' })
}

export async function acceptTask(id) {
  const response = await apiClient.post(`/logistics/porter/requests/${id}/accept/`)
  return response.data
}

export async function startTask(id) {
  const response = await apiClient.post(`/logistics/porter/requests/${id}/start/`)
  return response.data
}

export async function completeTask(id) {
  const response = await apiClient.post(`/logistics/porter/requests/${id}/complete/`)
  return response.data
}
