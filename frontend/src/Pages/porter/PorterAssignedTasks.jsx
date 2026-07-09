import { useCallback, useState } from 'react'
import { getErrorMessage } from '../../api/client'
import { fetchOpenPorterTasks } from '../../api/porter'
import PageHeader from '../../components/PageHeader'
import PorterTaskTable from '../../components/PorterTaskTable'
import { usePolling } from '../../hooks/usePolling'

function PorterAssignedTasks() {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadTasks = useCallback(async () => {
    try {
      const data = await fetchOpenPorterTasks()
      setTasks(data)
      setError('')
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load assigned tasks.'))
      setTasks([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  usePolling(loadTasks)

  const handleTaskUpdated = (updatedTask) => {
    setTasks((current) =>
      updatedTask.status === 'COMPLETED'
        ? current.filter((task) => task.id !== updatedTask.id)
        : current.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Assigned tasks"
        description="Live list of requests assigned to you that are pending, accepted, or in progress."
      />

      {error ? <p className="form-feedback form-feedback--error">{error}</p> : null}

      <PorterTaskTable
        tasks={tasks}
        emptyMessage={isLoading ? 'Loading assigned tasks...' : 'No assigned tasks.'}
        onTaskUpdated={handleTaskUpdated}
      />
    </>
  )
}

export default PorterAssignedTasks
