import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../../api'
import PageMessage from '../../components/ui/PageMessage'
import { cancelRegistration, listMyRegistrations } from '../../services/registrationService'
import { formatDate } from '../../utils/date'

export default function AttendeeDashboard() {
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const { data } = await listMyRegistrations()
      setRegistrations(data.data.registrations.map((registration) => ({
        ...registration,
        canCancel: registration.event && Date.parse(registration.event.startsAt) > Date.now(),
      })))
      setError('')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const cancel = async (eventId) => {
    try {
      await cancelRegistration(eventId)
      await load()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Your calendar</span>
          <h1>My registrations</h1>
        </div>
        <Link className="button button-primary" to="/">Explore events</Link>
      </div>
      {error && <PageMessage error>{error}</PageMessage>}
      {loading ? <PageMessage>Loading your registrations…</PageMessage> : registrations.length ? (
        <div className="management-list">
          {registrations.map((registration) => (
            <article className="management-card" key={registration._id}>
              <div className="management-info">
                <span className={`status-pill status-${registration.status}`}>{registration.status}</span>
                <h2>
                  {registration.event
                    ? <Link to={`/events/${registration.event._id}`}>{registration.event.title}</Link>
                    : 'Event unavailable'}
                </h2>
                <p>
                  {registration.event
                    ? formatDate(registration.event.startsAt)
                    : 'Event details are no longer available'}
                </p>
              </div>
              {registration.status === 'active' && registration.canCancel && (
                <button
                  className="button button-danger-quiet"
                  onClick={() => cancel(registration.event._id)}
                >
                  Cancel registration
                </button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>No registrations yet</h3>
          <p>Find an event and save your spot.</p>
          <Link className="text-link" to="/">Browse events →</Link>
        </div>
      )}
    </section>
  )
}
