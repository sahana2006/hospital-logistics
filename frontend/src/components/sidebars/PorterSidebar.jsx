import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const navItems = [
  { to: 'overview', label: 'Dashboard Overview', icon: 'overview' },
  { to: 'assigned-tasks', label: 'Assigned Tasks', icon: 'assigned' },
  { to: 'active-task', label: 'Active Task', icon: 'active' },
  { to: 'task-history', label: 'Task History', icon: 'history' },
  { to: 'notifications', label: 'Notifications', icon: 'notifications' },
  { to: 'profile', label: 'Profile', icon: 'profile' },
]

function NavIcon({ name }) {
  const paths = {
    overview: 'M5 3h14v7H5V3Zm0 9h14v9H5v-9Z',
    assigned: 'M4 5h16v4H4V5Zm0 7h10v4H4v-4Zm12 0h4v4h-4v-4Z',
    active: 'M6 6h12v12H6V6Zm2 2v8h8V8H8Z',
    history: 'M6 4h12v16H6V4Zm2 3v2h8V7H8Zm0 5v2h8v-2H8Z',
    notifications: 'M12 3a3 3 0 0 1 3 3v2.1c1.7.5 3 2 3 3.9V17H6v-4.9c0-1.9 1.3-3.4 3-3.9V6a3 3 0 0 1 3-3Zm0 18a2.5 2.5 0 0 0 2.5-2.5H9.5A2.5 2.5 0 0 0 12 21Z',
    profile: 'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm-7 8a7 7 0 0 1 14 0H5Z',
  }

  return (
    <svg className="sidebar-nav__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d={paths[name]} />
    </svg>
  )
}

function PorterSidebar() {
  return (
    <nav className="sidebar-nav" aria-label="Porter dashboard navigation">
      <p className="sidebar-nav__section">Porter Portal</p>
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

export default PorterSidebar
