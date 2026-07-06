import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './DashboardLayout.css'

function DashboardLayout({ Sidebar, portalLabel }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout, isLoading } = useAuth()
  const navigate = useNavigate()

  const closeSidebar = () => setSidebarOpen(false)

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className={`dashboard-layout${sidebarOpen ? ' dashboard-layout--sidebar-open' : ''}`}>
      <button
        type="button"
        className="dashboard-layout__overlay"
        aria-label="Close navigation menu"
        onClick={closeSidebar}
      />

      <aside className="dashboard-layout__sidebar">
        <div className="dashboard-layout__brand">
          <span className="dashboard-layout__brand-badge">HL</span>
          <div className="dashboard-layout__brand-copy">
            <strong>Hospital Logistics</strong>
            <small>{portalLabel}</small>
          </div>
        </div>

        <div className="dashboard-layout__sidebar-body" onClick={closeSidebar}>
          <Sidebar />
        </div>

        <div className="dashboard-layout__sidebar-footer">
          <button
            type="button"
            className="dashboard-layout__logout"
            onClick={handleLogout}
            disabled={isLoading}
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className="dashboard-layout__main">
        <header className="dashboard-layout__topbar">
          <button
            type="button"
            className="dashboard-layout__menu-btn"
            aria-label="Open navigation menu"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <p className="dashboard-layout__topbar-title">
            {user?.full_name || user?.email || portalLabel}
          </p>
        </header>

        <main className="dashboard-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
