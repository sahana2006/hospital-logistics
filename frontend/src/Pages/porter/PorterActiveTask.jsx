import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'

function PorterActiveTask() {
  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Active task"
        description="Focus on your current in-progress task and update its status when ready."
      />
      <section className="panel">
        <EmptyState
          title="No active task"
          message="When you start a task, its details and actions will be shown here."
        />
      </section>
    </>
  )
}

export default PorterActiveTask
