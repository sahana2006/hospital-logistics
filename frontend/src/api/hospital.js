import { apiClient } from './client'

export async function fetchHospitalLocations() {
  const response = await apiClient.get('/hospital/locations/')
  return response.data
}
