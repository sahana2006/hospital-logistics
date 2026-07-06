import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roleHome = {
  NURSE: '/dashboard/nurse/overview',
  PORTER: '/dashboard/porter/overview',
  ADMIN: '/dashboard/nurse/overview',
}

function RequireRole({ role, children }) {
  const { user, isLoading } = useAuth()
  const isAllowed = user?.role === role || (role === 'NURSE' && user?.role === 'ADMIN')

  if (isLoading) {
    return (
      <main className="auth-loading">
        <p>Loading session...</p>
      </main>
    )
  }

  if (!isAllowed) {
    const redirectTo = roleHome[user?.role] || '/dashboard'
    return <Navigate to={redirectTo} replace />
  }

  return children
}

export default RequireRole
