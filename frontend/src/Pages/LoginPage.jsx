import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './LoginPage.css'

function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    clearError()

    if (!email.trim() || !password) {
      setFormError('Email and password are required.')
      return
    }

    try {
      await login(email.trim(), password)
      navigate('/dashboard')
    } catch {
      // Error message is handled by auth context.
    }
  }

  const displayError = formError || error

  return (
    <main className="login-shell">
      <section className="login-hero">
        <div className="login-card">
          <div className="login-brand">
            <span className="brand-badge">HL</span>
            <div>
              <p className="login-kicker">Hospital Logistics</p>
              <h1>Login</h1>
            </div>
          </div>

          <p className="login-copy">
            Sign in to manage internal transport, routing, and logistics operations across the hospital.
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            {displayError ? <p className="login-error">{displayError}</p> : null}

            <label>
              <span>Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isLoading}
              />
            </label>

            <label>
              <span>Password</span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isLoading}
              />
            </label>

            <div className="login-actions">
              <button type="submit" className="btn btn-primary btn-login-submit" disabled={isLoading}>
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
              <a href="/" className="login-back-link">
                Back to home
              </a>
            </div>
          </form>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
