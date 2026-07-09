import { useNavigate } from 'react-router-dom'
import CreateRequestForm from '../../components/CreateRequestForm'
import PageHeader from '../../components/PageHeader'

function NurseCreateRequest() {
  const navigate = useNavigate()

  const handleSuccess = () => {
    navigate('/dashboard/nurse/active-requests', {
      state: { refreshRequests: true },
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Create request"
        description="Submit a new logistics request for patient transport, equipment movement, or supply delivery."
      />
      <CreateRequestForm onSuccess={handleSuccess} />
    </>
  )
}

export default NurseCreateRequest
