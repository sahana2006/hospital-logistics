import PageHeader from '../../components/PageHeader'
import ProfilePanel from '../../components/ProfilePanel'

function PorterProfile() {
  return (
    <>
      <PageHeader
        eyebrow="Porter portal"
        title="Profile"
        description="View your account details and role information."
      />
      <ProfilePanel />
    </>
  )
}

export default PorterProfile
