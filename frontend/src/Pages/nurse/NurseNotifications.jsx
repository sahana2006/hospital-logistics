import NotificationPanel from '../../components/NotificationPanel'
import PageHeader from '../../components/PageHeader'

function NurseNotifications() {
  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Notifications"
        description="Stay informed about request updates, assignments, and delivery status changes."
      />
      <NotificationPanel
        emptyTitle="No notifications"
        emptyMessage="Alerts for your requests will appear here when available."
      />
    </>
  )
}

export default NurseNotifications
