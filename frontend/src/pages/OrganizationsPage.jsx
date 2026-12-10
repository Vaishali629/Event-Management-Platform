import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage, getMediaUrl } from '../api'
import PageMessage from '../components/ui/PageMessage'
import { listPublicOrganizations } from '../services/organizationService'

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listPublicOrganizations({ limit: 50 })
      .then(({ data }) => {
        if (active) setOrganizations(data.data.organizations)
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
  }, [])

  return (
    <section className="directory-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Meet the hosts</span>
          <h1>Organizations</h1>
        </div>
        <p>Discover the teams bringing people together.</p>
      </div>
      {error && <PageMessage error>{error}</PageMessage>}
      {loading ? <PageMessage>Loading organizations…</PageMessage> : organizations.length ? (
        <div className="organization-grid">
          {organizations.map((organization) => (
            <article className="organization-card" key={organization._id}>
              {organization.logoUrl
                ? <img className="organization-avatar" src={getMediaUrl(organization.logoUrl)} alt={`${organization.name} logo`} />
                : <span className="organization-avatar" aria-hidden="true">{organization.name.charAt(0).toUpperCase()}</span>}
              <h2>{organization.name}</h2>
              <p>{organization.description}</p>
              <Link className="text-link" to={`/organizations/${organization._id}`}>
                View organization →
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No organizations yet</h2>
          <p>Organizer accounts can create an organization from their dashboard.</p>
        </div>
      )}
    </section>
  )
}
