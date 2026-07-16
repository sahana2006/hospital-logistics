import { useCallback, useState } from 'react'
import { getErrorMessage } from '../../api/client'
import { fetchCompletedRequests } from '../../api/logistics'
import PageHeader from '../../components/PageHeader'
import RequestTable from '../../components/RequestTable'
import { usePolling } from '../../hooks/usePolling'
import { mapNurseRequestRows, NURSE_HISTORY_COLUMNS } from '../../utils/requestColumns'

function NurseRequestHistory() {
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadRequests = useCallback(async () => {
    try {
      const data = await fetchCompletedRequests()
      setRequests(mapNurseRequestRows(data))
      setError('')
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load request history.'))
      setRequests([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  usePolling(loadRequests)

  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Request history"
        description="Browse previously completed logistics requests."
      />

      {error ? <p className="form-feedback form-feedback--error">{error}</p> : null}

      <RequestTable
        columns={NURSE_HISTORY_COLUMNS}
        rows={requests}
        emptyMessage={isLoading ? 'Loading request history...' : 'No request history yet.'}
      />
    </>
  )
}

export default NurseRequestHistory
