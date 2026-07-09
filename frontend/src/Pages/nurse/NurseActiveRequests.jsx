import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getErrorMessage } from '../../api/client'
import { fetchActiveRequests } from '../../api/logistics'
import PageHeader from '../../components/PageHeader'
import RequestTable from '../../components/RequestTable'

const columns = [
  { key: 'request_id', label: 'Request ID' },
  { key: 'request_type_display', label: 'Type' },
  { key: 'pickup_location_name', label: 'Pickup' },
  { key: 'destination_location_name', label: 'Destination' },
  { key: 'priority_display', label: 'Priority' },
  { key: 'status_display', label: 'Status' },
]

function NurseActiveRequests() {
  const location = useLocation()
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshToken, setRefreshToken] = useState(0)

  const loadRequests = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const data = await fetchActiveRequests()
      setRequests(data)
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load active requests.'))
      setRequests([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRequests()
  }, [loadRequests, refreshToken, location.key])

  useEffect(() => {
    if (location.state?.refreshRequests) {
      setRefreshToken((current) => current + 1)
    }
  }, [location.state])

  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Active requests"
        description="View and monitor requests that are currently in progress."
      />

      {error ? <p className="form-feedback form-feedback--error">{error}</p> : null}

      <RequestTable
        columns={columns}
        rows={requests}
        emptyMessage={isLoading ? 'Loading active requests...' : 'No active requests.'}
      />
    </>
  )
}

export default NurseActiveRequests
