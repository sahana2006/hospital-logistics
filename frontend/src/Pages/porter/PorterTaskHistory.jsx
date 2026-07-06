import PageHeader from '../../components/PageHeader'
import RequestTable from '../../components/RequestTable'

const columns = ['Task ID', 'Type', 'Route', 'Completed', 'Duration', 'Status']

function PorterTaskHistory() {
  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Task history"
        description="Review completed tasks and past delivery records."
      />
      <RequestTable columns={columns} emptyMessage="No task history yet." />
    </>
  )
}

export default PorterTaskHistory
