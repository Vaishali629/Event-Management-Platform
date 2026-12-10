import { Link } from 'react-router-dom'
import { getMediaUrl } from '../../api'
import { formatDate } from '../../utils/date'

export default function EventCard({ event }) {
  const available = Math.max(0, event.capacity - event.registrationCount)

  return (
    <article className="event-card">
      {event.bannerImageUrl && (
        <img className="event-card-image" src={getMediaUrl(event.bannerImageUrl)} alt={`${event.title} banner`} />
      )}
      <div className="event-card-top">
        <span className="eyebrow">{event.format === 'online' ? 'Online event' : event.venueName || 'In person'}</span>
        <span className="availability">{available} {available === 1 ? 'spot' : 'spots'} left</span>
      </div>
      <h2><Link to={`/events/${event._id}`}>{event.title}</Link></h2>
      <p className="event-description">{event.description}</p>
      <div className="event-card-meta">
        <span>{formatDate(event.startsAt)}</span>
        <span>Hosted by {event.organization?.name || event.organizer?.name || 'Organizer'}</span>
      </div>
      <Link className="text-link" to={`/events/${event._id}`}>
        View event <span aria-hidden="true">→</span>
      </Link>
    </article>
  )
}
