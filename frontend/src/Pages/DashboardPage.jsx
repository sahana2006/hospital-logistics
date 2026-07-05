import { useAuth } from '../context/AuthContext'
import './DashboardPage.css'

function DashboardPage({ onNavigate }) {
  const { user, logout, isLoading } = useAuth()

  const handleLogout = async () => {
    await logout()
    onNavigate('/')
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-card">
        <div className="dashboard-header">
          <div>
            <p className="dashboard-kicker">Hospital Logistics</p>
            <h1>Welcome back{user?.full_name ? `, ${user.full_name}` : ''}</h1>
          </div>
          <button type="button" className="btn btn-outline" onClick={handleLogout} disabled={isLoading}>
            Sign out
          </button>
        </div>

        <div className="dashboard-grid">
          <article>
            <span>Email</span>
            <strong>{user?.email}</strong>
          </article>
          <article>
            <span>Role</span>
            <strong>{user?.role}</strong>
          </article>
          <article>
            <span>Status</span>
            <strong>{user?.is_active ? 'Active' : 'Inactive'}</strong>
          </article>
        </div>

        <p className="dashboard-copy">
          You are signed in with a valid access token. The app will refresh your session automatically when the access token expires.
        </p>

        <a href="/" data-app-route className="dashboard-back-link">
          Back to home
        </a>
      </section>
    </main>
  )
}

export default DashboardPage
