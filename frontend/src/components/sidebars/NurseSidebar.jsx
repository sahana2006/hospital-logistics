import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const navItems = [
  { to: 'overview', label: 'Dashboard Overview', icon: 'overview' },
  { to: 'create-request', label: 'Create Request', icon: 'create' },
  { to: 'active-requests', label: 'Active Requests', icon: 'active' },
  { to: 'request-history', label: 'Request History', icon: 'history' },
  { to: 'profile', label: 'Profile', icon: 'profile' },
]

function NavIcon({ name }) {
  const paths = {
    overview: 'M5 3h14v7H5V3Zm0 9h14v9H5v-9Z',
    create: 'M6 6h12v4H6V6Zm0 8h12v4H6v-4Z',
    active: 'M6 6h12v4H6V6Zm0 8h12v4H6v-4Z',
    history: 'M6 4h12v16H6V4Zm2 3v2h8V7H8Zm0 5v2h8v-2H8Z',
    profile: 'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm-7 8a7 7 0 0 1 14 0H5Z',
  }

  return (
    <svg className="sidebar-nav__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d={paths[name]} />
    </svg>
  )
}

function NurseSidebar() {
  return (
    <nav className="sidebar-nav" aria-label="Nurse dashboard navigation">
      <p className="sidebar-nav__section">Nurse Portal</p>
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `sidebar-nav__link${isActive ? ' sidebar-nav__link--active' : ''}`
          }
        >
          <NavIcon name={item.icon} />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export default NurseSidebar