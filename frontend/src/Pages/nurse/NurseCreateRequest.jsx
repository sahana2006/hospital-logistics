import CreateRequestForm from '../../components/CreateRequestForm'
import PageHeader from '../../components/PageHeader'

function NurseCreateRequest() {
  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Create request"
        description="Submit a new logistics request for patient transport, equipment movement, or supply delivery."
      />
      <CreateRequestForm />
    </>
  )
}

export default NurseCreateRequest
