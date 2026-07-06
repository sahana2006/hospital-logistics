import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'

function PorterAssignedTasks() {
  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Assigned tasks"
        description="Review tasks assigned to you and ready to be started."
      />
      <section className="panel">
        <EmptyState
          title="No assigned tasks"
          message="New task assignments will appear here when they are routed to you."
        />
      </section>
    </>
  )
}

export default PorterAssignedTasks
