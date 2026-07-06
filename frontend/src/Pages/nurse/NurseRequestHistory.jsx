import PageHeader from '../../components/PageHeader'
import RequestTable from '../../components/RequestTable'

const columns = ['Request ID', 'Type', 'Completed', 'Duration', 'Porter', 'Status']

function NurseRequestHistory() {
  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Request history"
        description="Browse previously completed and closed logistics requests."
      />
      <RequestTable columns={columns} emptyMessage="No request history yet." />
    </>
  )
}

export default NurseRequestHistory
