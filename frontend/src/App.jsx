import { useEffect, useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import DashboardPage from './Pages/DashboardPage'
import LandingPage from './Pages/LandingPage'
import LoginPage from './Pages/LoginPage'

function AppRoutes() {
  const [path, setPath] = useState(window.location.pathname)
  const { isAuthenticated, isLoading } = useAuth()

  const navigate = (nextPath) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath)
      setPath(nextPath)
    }
  }

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const handleLinkClick = (event) => {
      const anchor = event.target.closest('a[data-app-route]')
      if (!anchor) return

      event.preventDefault()
      navigate(anchor.getAttribute('href') || '/')
    }

    document.addEventListener('click', handleLinkClick)
    return () => document.removeEventListener('click', handleLinkClick)
  }, [])

  useEffect(() => {
    if (isLoading) return

    if (path === '/dashboard' && !isAuthenticated) {
      navigate('/login')
      return
    }

    if (path === '/login' && isAuthenticated) {
      navigate('/dashboard')
    }
  }, [path, isAuthenticated, isLoading])

  if (path === '/login') {
    return <LoginPage onNavigate={navigate} />
  }

  if (path === '/dashboard') {
    return <DashboardPage onNavigate={navigate} />
  }

  return <LandingPage isAuthenticated={isAuthenticated} />
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

export default App
