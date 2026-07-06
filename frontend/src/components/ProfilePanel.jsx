import { useAuth } from '../context/AuthContext'
import './dashboard-components.css'

function ProfilePanel() {
  const { user } = useAuth()

  const fields = [
    { label: 'Full name', value: user?.full_name || '—' },
    { label: 'Email', value: user?.email || '—' },
    { label: 'Role', value: user?.role || '—' },
    { label: 'Account status', value: user?.is_active ? 'Active' : 'Inactive' },
    { label: 'Member since', value: user?.date_joined ? new Date(user.date_joined).toLocaleDateString() : '—' },
  ]

  return (
    <section className="panel">
      <div className="profile-grid">
        {fields.map((field) => (
          <div key={field.label} className="profile-field">
            <span>{field.label}</span>
            <strong>{field.value}</strong>
          </div>
        ))}
      </div>
    </section>
  )
}

export default ProfilePanel
