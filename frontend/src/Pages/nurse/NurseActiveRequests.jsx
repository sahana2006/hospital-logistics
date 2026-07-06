import PageHeader from '../../components/PageHeader'
import RequestTable from '../../components/RequestTable'

const columns = ['Request ID', 'Type', 'Pickup', 'Destination', 'Priority', 'Status']

function NurseActiveRequests() {
  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Active requests"
        description="View and monitor requests that are currently in progress."
      />
      <RequestTable columns={columns} emptyMessage="No active requests." />
    </>
  )
}

export default NurseActiveRequests
