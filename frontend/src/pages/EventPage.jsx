import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getErrorMessage, getMediaUrl } from '../api'
import PageMessage from '../components/ui/PageMessage'
import { useAuth } from '../useAuth'
import { formatDate } from '../utils/date'
import { getEvent } from '../services/eventService'
import {
  cancelRegistration,
  getMyRegistration,
  registerForEvent,
} from '../services/registrationService'

export default function EventPage() {
  const { eventId } = useParams()
  const { user } = useAuth()
  const [event, setEvent] = useState(null)
  const [registration, setRegistration] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadEvent = useCallback(async () => {
    try {
      const response = await getEvent(eventId)
      const loadedEvent = response.data.data.event
      setEvent({ ...loadedEvent, hasStarted: Date.parse(loadedEvent.startsAt) <= Date.now() })
      if (user?.role === 'attendee') {
        const registrationResponse = await getMyRegistration(eventId)
        const savedRegistration = registrationResponse.data.data.registration
        setRegistration(savedRegistration?.status === 'active' ? savedRegistration : null)
      } else {
        setRegistration(null)
      }
      setError('')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [eventId, user])

  useEffect(() => {
    loadEvent()
  }, [loadEvent])

  const register = async () => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await registerForEvent(eventId)
      setMessage('You are registered. See you there!')
      await loadEvent()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  const cancel = async () => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await cancelRegistration(eventId)
      setMessage('Your registration has been cancelled.')
      await loadEvent()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <PageMessage>Loading event…</PageMessage>
  if (error && !event) return <PageMessage error>{error}</PageMessage>
  if (!event) return <PageMessage error>Event not found.</PageMessage>
  const available = Math.max(0, event.capacity - event.registrationCount)

  return (
    <section className="detail-layout">
      <div className="detail-main">
        <Link className="back-link" to="/">← Back to events</Link>
        {event.bannerImageUrl && (
          <img className="event-detail-banner" src={getMediaUrl(event.bannerImageUrl)} alt={`${event.title} banner`} />
        )}
        <div className="event-detail-heading">
          {event.eventLogoUrl && (
            <img className="event-detail-logo" src={getMediaUrl(event.eventLogoUrl)} alt={`${event.title} logo`} />
          )}
          <div>
            <span className="eyebrow">{event.format === 'online' ? 'Online event' : 'In-person event'}</span>
            <h1>{event.title}</h1>
          </div>
        </div>
        <p className="detail-description">{event.description}</p>
        <div className="detail-block">
          <h2>When</h2>
          <p>{formatDate(event.startsAt)} – {formatDate(event.endsAt)}</p>
        </div>
        <div className="detail-block">
          <h2>Where</h2>
          {event.format === 'online'
            ? registration?.event?.meetingUrl
              ? <p>Online · <a href={registration.event.meetingUrl} target="_blank" rel="noreferrer">Join the event</a></p>
              : <p>Online · Meeting details are available to registered attendees.</p>
            : <p>{event.venueName}<br />{event.address}</p>}
        </div>
        <div className="detail-block">
          <h2>Hosted by</h2>
          <p>
            {event.organization?._id ? (
              <Link to={`/organizations/${event.organization._id}`}>{event.organization.name}</Link>
            ) : event.organizer?.name || 'Event organizer'}
          </p>
        </div>
      </div>
      <aside className="booking-card">
        <span className="eyebrow">Save your spot</span>
        <h2>{available > 0 ? `${available} ${available === 1 ? 'spot' : 'spots'} remaining` : 'Event is full'}</h2>
        <p>Registration is free for this event.</p>
        {error && <PageMessage error>{error}</PageMessage>}
        {message && <PageMessage>{message}</PageMessage>}
        {user?.role === 'attendee' ? (
          registration
            ? (
              <button
                className="button button-outline button-wide"
                disabled={busy || event.hasStarted}
                onClick={cancel}
              >
                {busy ? 'Please wait…' : 'Cancel registration'}
              </button>
            )
            : (
              <button
                className="button button-primary button-wide"
                disabled={busy || available < 1 || event.hasStarted}
                onClick={register}
              >
                {busy ? 'Reserving…' : 'Register for free'}
              </button>
            )
        ) : user ? (
          <p className="muted">Attendee accounts can register for events.</p>
        ) : (
          <Link className="button button-primary button-wide" to="/login">Sign in to register</Link>
        )}
      </aside>
    </section>
  )
}
