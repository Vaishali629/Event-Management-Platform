import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getErrorMessage, getMediaUrl } from '../api'
import EventCard from '../components/events/EventCard'
import PageMessage from '../components/ui/PageMessage'
import { getPublicOrganization } from '../services/organizationService'

export default function OrganizationPage() {
  const { organizationId } = useParams()
  const [organization, setOrganization] = useState(null)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getPublicOrganization(organizationId)
      .then(({ data }) => {
        if (!active) return
        setOrganization(data.data.organization)
        setEvents(data.data.events)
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
  }, [organizationId])

  if (loading) return <PageMessage>Loading organization…</PageMessage>
  if (error) return <PageMessage error>{error}</PageMessage>
  if (!organization) return <PageMessage error>Organization not found.</PageMessage>

  return (
    <section className="organization-profile">
      <Link className="back-link" to="/organizations">← All organizations</Link>
      <header className="organization-profile-header">
        {organization.logoUrl
          ? <img className="organization-avatar organization-avatar-large" src={getMediaUrl(organization.logoUrl)} alt={`${organization.name} logo`} />
          : <span className="organization-avatar organization-avatar-large" aria-hidden="true">{organization.name.charAt(0).toUpperCase()}</span>}
        <div>
          <span className="eyebrow">Event host</span>
          <h1>{organization.name}</h1>
          {organization.owner?.name && <p className="muted">Managed by {organization.owner.name}</p>}
        </div>
      </header>
      <p className="organization-description">{organization.description}</p>
      <div className="organization-contact">
        {organization.contactEmail && <a href={`mailto:${organization.contactEmail}`}>{organization.contactEmail}</a>}
        {organization.website && (
          <a href={organization.website} target="_blank" rel="noreferrer">Visit website</a>
        )}
      </div>
      <div className="section-heading organization-events-heading">
        <div><span className="eyebrow">Coming up</span><h2>Events by {organization.name}</h2></div>
      </div>
      {events.length ? (
        <div className="event-grid">
          {events.map((event) => <EventCard key={event._id} event={event} />)}
        </div>
      ) : (
        <div className="empty-state"><h3>No upcoming events</h3><p>Check back later for new events.</p></div>
      )}
    </section>
  )
}
