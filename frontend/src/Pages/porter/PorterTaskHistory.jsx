import { useCallback, useState } from 'react'
import { getErrorMessage } from '../../api/client'
import { fetchCompletedPorterTasks } from '../../api/porter'
import PageHeader from '../../components/PageHeader'
import RequestTable from '../../components/RequestTable'
import { usePolling } from '../../hooks/usePolling'
import { mapPorterTaskRows, PORTER_HISTORY_COLUMNS } from '../../utils/requestColumns'

function PorterTaskHistory() {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadTasks = useCallback(async () => {
    try {
      const data = await fetchCompletedPorterTasks()
      setTasks(mapPorterTaskRows(data))
      setError('')
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load task history.'))
      setTasks([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  usePolling(loadTasks)

  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Task history"
        description="Review completed tasks and past delivery records."
      />

      {error ? <p className="form-feedback form-feedback--error">{error}</p> : null}

      <RequestTable
        columns={PORTER_HISTORY_COLUMNS}
        rows={tasks}
        emptyMessage={isLoading ? 'Loading task history...' : 'No task history yet.'}
      />
    </>
  )
}

export default PorterTaskHistory
