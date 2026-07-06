import EmptyState from './EmptyState'
import './dashboard-components.css'

function NotificationPanel({ title = 'Notifications', emptyTitle = 'No notifications', emptyMessage }) {
  return (
    <section className="panel notification-panel">
      <div className="notification-panel__header">
        <h2 className="notification-panel__title">{title}</h2>
        <span className="notification-panel__badge">0</span>
      </div>
      <EmptyState title={emptyTitle} message={emptyMessage} />
    </section>
  )
}

export default NotificationPanel
