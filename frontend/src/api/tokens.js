const ACCESS_TOKEN_KEY = 'hl_access_token'
const REFRESH_TOKEN_KEY = 'hl_refresh_token'
const USER_KEY = 'hl_user'

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setAuthSession({ access, refresh, user }) {
  localStorage.setItem(ACCESS_TOKEN_KEY, access)
  localStorage.setItem(REFRESH_TOKEN_KEY, refresh)
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  }
}

export function setAccessToken(access) {
  localStorage.setItem(ACCESS_TOKEN_KEY, access)
}

export function setRefreshToken(refresh) {
  localStorage.setItem(REFRESH_TOKEN_KEY, refresh)
}

export function clearAuthSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}
