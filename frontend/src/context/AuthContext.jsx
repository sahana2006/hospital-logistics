import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  fetchCurrentUser,
  getInitialAuthState,
  login as loginRequest,
  logout as logoutRequest,
} from '../api/auth'
import { getErrorMessage } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const initialState = getInitialAuthState()
  const [user, setUser] = useState(initialState.user)
  const [isAuthenticated, setIsAuthenticated] = useState(initialState.isAuthenticated)
  const [isLoading, setIsLoading] = useState(initialState.isAuthenticated)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!initialState.isAuthenticated) {
      return
    }

    let cancelled = false

    async function hydrateSession() {
      try {
        const currentUser = await fetchCurrentUser()
        if (!cancelled) {
          setUser(currentUser)
          setIsAuthenticated(true)
        }
      } catch {
        if (!cancelled) {
          setUser(null)
          setIsAuthenticated(false)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    hydrateSession()

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email, password) => {
    setError(null)
    setIsLoading(true)

    try {
      const { user: loggedInUser } = await loginRequest(email, password)
      setUser(loggedInUser)
      setIsAuthenticated(true)
      return loggedInUser
    } catch (requestError) {
      const message = getErrorMessage(requestError, 'Unable to sign in.')
      setError(message)
      throw requestError
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setIsLoading(true)
    try {
      await logoutRequest()
    } finally {
      setUser(null)
      setIsAuthenticated(false)
      setError(null)
      setIsLoading(false)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      error,
      login,
      logout,
      clearError: () => setError(null),
    }),
    [user, isAuthenticated, isLoading, error, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
