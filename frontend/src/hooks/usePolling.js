import { useEffect, useRef } from 'react'
import { useDashboardRefresh } from '../context/DashboardRefreshContext'

export function usePolling(callback, intervalMs = 5000, enabled = true) {
  const { refreshKey } = useDashboardRefresh()
  const callbackRef = useRef(callback)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    if (!enabled) return undefined

    let cancelled = false

    const run = async () => {
      if (cancelled) return
      await callbackRef.current()
    }

    run()
    const timer = setInterval(run, intervalMs)

    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [enabled, intervalMs, refreshKey])
}
