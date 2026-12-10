import { Navigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import PageMessage from '../ui/PageMessage'

export default function RequireAuth({ roles, children }) {
  const { user, loading } = useAuth()
  if (loading) return <PageMessage>Checking your account…</PageMessage>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}
