import { useCallback, useState } from 'react'
import { getErrorMessage } from '../../api/client'
import { fetchPorterDashboard } from '../../api/porter'
import PageHeader from '../../components/PageHeader'
import PorterTaskTable from '../../components/PorterTaskTable'
import SummaryCard from '../../components/SummaryCard'
import SummaryGrid from '../../components/SummaryGrid'
import { usePolling } from '../../hooks/usePolling'

function PorterOverview() {
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const loadDashboard = useCallback(async () => {
    try {
      const data = await fetchPorterDashboard()
      setDashboard(data)
      setError('')
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load dashboard data.'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  usePolling(loadDashboard)

  const recentTasks = dashboard?.recent_tasks || []

  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Dashboard overview"
        description="Monitor assigned work, active tasks, and daily completion metrics."
      />

      {error ? <p className="form-feedback form-feedback--error">{error}</p> : null}

      <SummaryGrid>
        <SummaryCard
          label="Assigned tasks"
          value={dashboard?.assigned_tasks ?? '—'}
          hint="Waiting for acceptance"
        />
        <SummaryCard
          label="Active tasks"
          value={dashboard?.active_tasks ?? '—'}
          hint="Accepted or in progress"
        />
        <SummaryCard
          label="Completed today"
          value={dashboard?.completed_today ?? '—'}
          hint="Tasks finished today"
        />
        <SummaryCard
          label="Current location"
          value={dashboard?.current_location ?? '—'}
          hint="Your latest reported location"
        />
        <SummaryCard
          label="Current status"
          value={dashboard?.current_status_display ?? '—'}
          hint="Availability status"
        />
      </SummaryGrid>

      <PageHeader
        title="Open tasks"
        description="Assigned, accepted, and in-progress requests with route details."
      />

      {recentTasks.length > 0 ? (
        <PorterTaskTable tasks={recentTasks} emptyMessage="No open tasks." />
      ) : (
        <section className="panel">
          <p className="empty-state__text">
            {isLoading ? 'Loading open tasks...' : 'No open tasks right now.'}
          </p>
        </section>
      )}
    </>
  )
}

export default PorterOverview
