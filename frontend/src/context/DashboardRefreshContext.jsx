import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const DashboardRefreshContext = createContext(null)

export function DashboardRefreshProvider({ children }) {
  const [refreshKey, setRefreshKey] = useState(0)

  const triggerRefresh = useCallback(() => {
    setRefreshKey((current) => current + 1)
  }, [])

  const value = useMemo(
    () => ({
      refreshKey,
      triggerRefresh,
    }),
    [refreshKey, triggerRefresh],
  )

  return (
    <DashboardRefreshContext.Provider value={value}>{children}</DashboardRefreshContext.Provider>
  )
}

export function useDashboardRefresh() {
  const context = useContext(DashboardRefreshContext)
  if (!context) {
    throw new Error('useDashboardRefresh must be used within a DashboardRefreshProvider.')
  }
  return context
}
