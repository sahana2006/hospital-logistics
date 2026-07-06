import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import SummaryCard from '../../components/SummaryCard'
import SummaryGrid from '../../components/SummaryGrid'

function NurseOverview() {
  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Dashboard overview"
        description="Track request activity and stay updated on logistics operations across your ward."
      />

      <SummaryGrid>
        <SummaryCard label="Active requests" hint="Currently open requests" />
        <SummaryCard label="Pending assignment" hint="Awaiting porter assignment" />
        <SummaryCard label="Completed today" hint="Requests closed today" />
        <SummaryCard label="Notifications" hint="Unread alerts" />
      </SummaryGrid>

      <section className="panel">
        <EmptyState
          title="No recent activity"
          message="Request summaries and recent updates will appear here once logistics data is connected."
        />
      </section>
    </>
  )
}

export default NurseOverview
