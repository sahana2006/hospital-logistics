import { apiClient, getErrorMessage } from './client'
import { clearAuthSession, getAccessToken, getRefreshToken, getStoredUser, setAuthSession } from './tokens'

export async function login(email, password) {
  const response = await apiClient.post('/auth/login/', { email, password })
  const { user, tokens } = response.data

  setAuthSession({
    access: tokens.access,
    refresh: tokens.refresh,
    user,
  })

  return { user, tokens }
}

export async function logout() {
  const refresh = getRefreshToken()

  try {
    if (refresh) {
      await apiClient.post('/auth/logout/', { refresh })
    }
  } catch (error) {
    console.warn('Logout request failed:', getErrorMessage(error))
  } finally {
    clearAuthSession()
  }
}

export async function fetchCurrentUser() {
  const response = await apiClient.get('/auth/me/')
  const user = response.data

  localStorage.setItem('hl_user', JSON.stringify(user))
  return user
}

export function getInitialAuthState() {
  const user = getStoredUser()
  const accessToken = getAccessToken()
  const refreshToken = getRefreshToken()

  return {
    user,
    isAuthenticated: Boolean(accessToken && refreshToken),
  }
}
