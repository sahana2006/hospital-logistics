import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import SummaryCard from '../../components/SummaryCard'
import SummaryGrid from '../../components/SummaryGrid'

function PorterOverview() {
  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Dashboard overview"
        description="Monitor assigned work, active tasks, and daily completion metrics."
      />

      <SummaryGrid>
        <SummaryCard label="Assigned tasks" hint="Tasks waiting to start" />
        <SummaryCard label="Active task" hint="Currently in progress" />
        <SummaryCard label="Completed today" hint="Tasks finished today" />
        <SummaryCard label="Notifications" hint="Unread alerts" />
      </SummaryGrid>

      <section className="panel">
        <EmptyState
          title="No task activity"
          message="Task summaries and workload updates will appear here once logistics data is connected."
        />
      </section>
    </>
  )
}

export default PorterOverview
