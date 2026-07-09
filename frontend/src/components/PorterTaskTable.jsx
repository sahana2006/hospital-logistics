import { useState } from 'react'
import { getErrorMessage } from '../api/client'
import { acceptTask, completeTask, startTask } from '../api/porter'
import { useDashboardRefresh } from '../context/DashboardRefreshContext'
import './dashboard-components.css'

function PorterTaskActions({ task, onUpdated }) {
  const { triggerRefresh } = useDashboardRefresh()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const runAction = async (actionFn) => {
    setIsSubmitting(true)
    setError('')

    try {
      const response = await actionFn(task.id)
      triggerRefresh()
      onUpdated?.(response.request)
    } catch (actionError) {
      setError(getErrorMessage(actionError, 'Unable to update task.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="porter-task-actions">
      {error ? <span className="porter-task-actions__error">{error}</span> : null}

      {task.status === 'ASSIGNED' ? (
        <button
          type="button"
          className="btn-dashboard btn-dashboard--primary"
          disabled={isSubmitting}
          onClick={() => runAction(acceptTask)}
        >
          Accept
        </button>
      ) : null}

      {task.status === 'ACCEPTED' ? (
        <button
          type="button"
          className="btn-dashboard btn-dashboard--primary"
          disabled={isSubmitting}
          onClick={() => runAction(startTask)}
        >
          Start
        </button>
      ) : null}

      {task.status === 'IN_PROGRESS' ? (
        <button
          type="button"
          className="btn-dashboard btn-dashboard--primary"
          disabled={isSubmitting}
          onClick={() => runAction(completeTask)}
        >
          Complete
        </button>
      ) : null}
    </div>
  )
}

function PorterRouteDetails({ task }) {
  const routeStops = task.shortest_route || []

  return (
    <div className="porter-route-details">
      <div className="porter-route-details__summary">
        <span>
          <strong>Suggested route:</strong> {task.route_display || '—'}
        </span>
        <span>
          <strong>Distance:</strong>{' '}
          {task.route_distance != null ? `${task.route_distance} m` : '—'}
        </span>
        <span>
          <strong>Travel time:</strong> {task.eta_display || '—'}
        </span>
      </div>

      {routeStops.length > 0 ? (
        <ol className="porter-route-details__stops">
          {routeStops.map((stop, index) => (
            <li key={`${stop.id}-${index}`}>
              <span className="porter-route-details__step">{index + 1}</span>
              <span>{stop.name}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  )
}

function PorterTaskTable({ tasks, emptyMessage, onTaskUpdated }) {
  const hasTasks = tasks.length > 0

  return (
    <div className="porter-task-list">
      {hasTasks ? (
        tasks.map((task) => (
          <article key={task.id} className="porter-task-card panel">
            <div className="porter-task-card__header">
              <div>
                <p className="porter-task-card__id">{task.request_id}</p>
                <h3 className="porter-task-card__title">{task.request_type_display}</h3>
              </div>
              <span className="porter-task-card__status">{task.status_display}</span>
            </div>

            <div className="porter-task-card__grid">
              <div>
                <span>Pickup</span>
                <strong>{task.pickup_location_name}</strong>
              </div>
              <div>
                <span>Destination</span>
                <strong>{task.destination_location_name}</strong>
              </div>
              <div>
                <span>Priority</span>
                <strong>{task.priority_display}</strong>
              </div>
              <div>
                <span>Requested by</span>
                <strong>{task.created_by_name}</strong>
              </div>
            </div>

            <PorterRouteDetails task={task} />

            {task.notes ? <p className="porter-task-card__notes">{task.notes}</p> : null}

            <PorterTaskActions task={task} onUpdated={onTaskUpdated} />
          </article>
        ))
      ) : (
        <section className="panel">
          <p className="empty-state__text">{emptyMessage}</p>
        </section>
      )}
    </div>
  )
}

export default PorterTaskTable
