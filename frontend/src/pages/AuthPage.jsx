import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api'
import { useAuth } from '../useAuth'
import { signIn as signInRequest, signUp } from '../services/authService'
import PageMessage from '../components/ui/PageMessage'

export default function AuthPage({ mode }) {
  const registerMode = mode === 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = registerMode ? await signUp(form) : await signInRequest(form)
      signIn(response.data.data)
      navigate(response.data.data.user.role === 'attendee' ? '/' : '/dashboard', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-aside">
        <span className="eyebrow eyebrow-light">Good things happen together</span>
        <h1>{registerMode ? 'Make plans<br />that matter.' : 'Welcome<br />back.'}</h1>
        <p>Find your people. Discover your next experience.</p>
      </div>
      <form className="form-card auth-card" onSubmit={submit}>
        <span className="eyebrow">{registerMode ? 'Create an account' : 'Your account'}</span>
        <h2>{registerMode ? 'Join Eventful' : 'Sign in'}</h2>
        {error && <PageMessage error>{error}</PageMessage>}
        {registerMode && (
          <label>
            <span>Full name</span>
            <input
              required
              minLength="2"
              maxLength="100"
              autoComplete="name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>
        )}
        <label>
          <span>Email address</span>
          <input
            required
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
        </label>
        <label>
          <span>Password</span>
          <input
            required
            type="password"
            minLength="8"
            autoComplete={registerMode ? 'new-password' : 'current-password'}
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
        </label>
        <button className="button button-primary button-wide" disabled={busy}>
          {busy ? 'Please wait…' : registerMode ? 'Create account' : 'Sign in'}
        </button>
        <p className="form-footnote">
          {registerMode ? 'Already have an account? ' : 'New to Eventful? '}
          <Link to={registerMode ? '/login' : '/register'}>
            {registerMode ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </section>
  )
}
