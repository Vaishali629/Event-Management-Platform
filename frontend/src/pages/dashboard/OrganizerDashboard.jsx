import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../../api'
import EventForm from '../../components/events/EventForm'
import PageMessage from '../../components/ui/PageMessage'
import { listMyEvents, updateEventStatus } from '../../services/eventService'
import { formatDate } from '../../utils/date'

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)

  const load = useCallback(async () => {
    try {
      const { data } = await listMyEvents()
      setEvents(data.data.events.map((event) => ({
        ...event,
        canPublish: Date.parse(event.startsAt) > Date.now(),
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

  const changeStatus = async (event, status) => {
    try {
      await updateEventStatus(event._id, status)
      await load()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  const saved = async () => {
    setEditing(null)
    setCreating(false)
    await load()
  }

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Organizer workspace</span>
          <h1>Your events</h1>
        </div>
        <div className="management-actions">
          <Link className="button button-outline" to="/dashboard/organizations">Organizations</Link>
          <button
            className="button button-primary"
            onClick={() => { setEditing(null); setCreating(true) }}
          >
            + Create event
          </button>
        </div>
      </div>
      {(creating || editing) && (
        <EventForm
          key={editing?._id || 'new-event'}
          initialEvent={editing}
          onSaved={saved}
          onCancel={() => { setEditing(null); setCreating(false) }}
        />
      )}
      {error && <PageMessage error>{error}</PageMessage>}
      {loading ? <PageMessage>Loading your events…</PageMessage> : events.length ? (
        <div className="management-list">
          {events.map((event) => (
            <article className="management-card" key={event._id}>
              <div className="management-info">
                <span className={`status-pill status-${event.status}`}>{event.status}</span>
                <h2>{event.title}</h2>
                <p>
                  {event.organization?.name || 'No organization'} · {formatDate(event.startsAt)} ·{' '}
                  {event.registrationCount}/{event.capacity} registered
                </p>
              </div>
              <div className="management-actions">
                <button
                  className="button button-outline"
                  onClick={() => { setCreating(false); setEditing(event) }}
                >
                  Edit
                </button>
                <Link className="button button-outline" to={`/events/${event._id}/attendees`}>
                  Attendees
                </Link>
                {event.status === 'published'
                  ? <button className="button button-quiet" onClick={() => changeStatus(event, 'unpublished')}>Unpublish</button>
                  : <button className="button button-primary" disabled={!event.canPublish} onClick={() => changeStatus(event, 'published')}>Publish</button>}
                {event.status !== 'cancelled' && (
                  <button className="button button-danger-quiet" onClick={() => changeStatus(event, 'cancelled')}>
                    Cancel event
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>Your first event starts here</h3>
          <p>Create an event to bring your community together.</p>
        </div>
      )}
    </section>
  )
}
