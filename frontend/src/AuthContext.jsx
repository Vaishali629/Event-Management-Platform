import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { getCurrentUser } from './services/authService'

const TOKEN_KEY = 'event-platform-token'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    let active = true
    if (!token) {
      return () => {
        active = false
      }
    }

    getCurrentUser()
      .then(({ data }) => {
        if (active) {
          setUser(data.data.user)
          setSessionError('')
        }
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 401) {
          localStorage.removeItem(TOKEN_KEY)
          setToken(null)
          setUser(null)
        } else {
          setSessionError('Could not verify your saved session. Check the backend connection and try again.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  const value = useMemo(() => ({
    user,
    loading,
    sessionError,
    signIn(session) {
      localStorage.setItem(TOKEN_KEY, session.token)
      setToken(session.token)
      setUser(session.user)
    },
    signOut() {
      localStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
      setLoading(false)
      setSessionError('')
    },
  }), [user, loading, sessionError])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
