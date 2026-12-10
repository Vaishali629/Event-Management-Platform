import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import PageMessage from '../ui/PageMessage'

export default function AppLayout({ children }) {
  const { user, signOut, sessionError } = useAuth()
  const navigate = useNavigate()

  const logout = () => {
    signOut()
    navigate('/')
  }

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/" aria-label="Eventful home">
          <span className="brand-mark">E</span>
          <span>Eventful</span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end>Explore</NavLink>
          <NavLink to="/organizations">Organizations</NavLink>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user ? (
            <div className="account-actions">
              <span className="user-label">{user.name}</span>
              <button className="button button-quiet" onClick={logout}>Sign out</button>
            </div>
          ) : (
            <div className="account-actions">
              <NavLink to="/login">Sign in</NavLink>
              <Link className="button button-primary button-small" to="/register">Get started</Link>
            </div>
          )}
        </nav>
      </header>
      <main className="main-content">
        {sessionError && <PageMessage error>{sessionError}</PageMessage>}
        {children}
      </main>
      <footer className="footer">
        <span>Eventful</span>
        <span>Discover something worth showing up for.</span>
      </footer>
    </>
  )
}
