import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getErrorMessage } from '../../api'
import PageMessage from '../../components/ui/PageMessage'
import { listEventRegistrations } from '../../services/eventService'
import { formatDate } from '../../utils/date'

export default function EventAttendeesPage() {
  const { eventId } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    listEventRegistrations(eventId)
      .then((response) => {
        if (active) setData(response.data.data)
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [eventId])

  if (loading) return <PageMessage>Loading attendee list…</PageMessage>
  if (error) return <PageMessage error>{error}</PageMessage>
  if (!data) return <PageMessage error>Could not load attendee list.</PageMessage>

  return (
    <section className="dashboard-section">
      <Link className="back-link" to="/dashboard">← Back to dashboard</Link>
      <div className="section-heading">
        <div>
          <span className="eyebrow">Event attendees</span>
          <h1>{data.event.title}</h1>
        </div>
        <span>{data.event.registrationCount}/{data.event.capacity} registered</span>
      </div>
      {data.registrations.length ? (
        <div className="management-list">
          {data.registrations.map((registration) => (
            <article className="management-card" key={registration._id}>
              <div className="management-info">
                <h3>{registration.attendee.name}</h3>
                <p>{registration.attendee.email}</p>
              </div>
              <span className="muted">Registered {formatDate(registration.registeredAt)}</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>No attendees yet</h3>
          <p>Registrations will show up here.</p>
        </div>
      )}
    </section>
  )
}
