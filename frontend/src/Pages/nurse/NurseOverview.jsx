import { useCallback, useState } from 'react'
import { getErrorMessage } from '../../api/client'
import { fetchNurseDashboard } from '../../api/logistics'
import PageHeader from '../../components/PageHeader'
import RequestTable from '../../components/RequestTable'
import SummaryCard from '../../components/SummaryCard'
import SummaryGrid from '../../components/SummaryGrid'
import { usePolling } from '../../hooks/usePolling'
import { mapNurseRequestRows, NURSE_OVERVIEW_COLUMNS } from '../../utils/requestColumns'

function NurseOverview() {
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const loadDashboard = useCallback(async () => {
    try {
      const data = await fetchNurseDashboard()
      setDashboard(data)
      setError('')
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load dashboard data.'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  usePolling(loadDashboard)

  const recentRequests = mapNurseRequestRows(dashboard?.recent_requests || [])

  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Dashboard overview"
        description="Track request activity and stay updated on logistics operations across your ward."
      />

      {error ? <p className="form-feedback form-feedback--error">{error}</p> : null}

      <SummaryGrid>
        <SummaryCard
          label="Total requests"
          value={dashboard?.total_requests ?? '—'}
          hint="All requests created by you"
        />
        <SummaryCard
          label="Active requests"
          value={dashboard?.active_requests ?? '—'}
          hint="Pending, assigned, accepted, in progress"
        />
        <SummaryCard
          label="Completed requests"
          value={dashboard?.completed_requests ?? '—'}
          hint="All completed requests"
        />
        <SummaryCard
          label="Completed today"
          value={dashboard?.completed_today ?? '—'}
          hint="Requests completed today"
        />
      </SummaryGrid>

      <PageHeader
        title="Recent requests"
        description="Live summary of your latest logistics requests."
      />

      <RequestTable
        columns={NURSE_OVERVIEW_COLUMNS}
        rows={recentRequests}
        emptyMessage={isLoading ? 'Loading recent requests...' : 'No recent requests.'}
      />
    </>
  )
}

export default NurseOverview
