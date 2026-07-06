import NotificationPanel from '../../components/NotificationPanel'
import PageHeader from '../../components/PageHeader'

function PorterNotifications() {
  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Notifications"
        description="Receive alerts for new assignments, route changes, and priority updates."
      />
      <NotificationPanel
        emptyTitle="No notifications"
        emptyMessage="Task and routing alerts will appear here when available."
      />
    </>
  )
}

export default PorterNotifications
