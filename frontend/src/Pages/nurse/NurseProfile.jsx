import PageHeader from '../../components/PageHeader'
import ProfilePanel from '../../components/ProfilePanel'

function NurseProfile() {
  return (
    <>
      <PageHeader
        eyebrow="Nurse portal"
        title="Profile"
        description="View your account details and role information."
      />
      <ProfilePanel />
    </>
  )
}

export default NurseProfile
