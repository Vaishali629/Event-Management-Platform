import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../../api'
import OrganizationForm from '../../components/organizations/OrganizationForm'
import PageMessage from '../../components/ui/PageMessage'
import { listMyOrganizations } from '../../services/organizationService'

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)

  const load = useCallback(async () => {
    try {
      const { data } = await listMyOrganizations()
      setOrganizations(data.data.organizations)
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
          <h1>Your organizations</h1>
        </div>
        <button className="button button-primary" onClick={() => { setEditing(null); setCreating(true) }}>
          + Create organization
        </button>
      </div>
      <p className="dashboard-intro">
        Create an organization before publishing events. Each event is linked to one organization.
      </p>
      {(creating || editing) && (
        <OrganizationForm
          key={editing?._id || 'new-organization'}
          organization={editing}
          onSaved={saved}
          onCancel={() => { setEditing(null); setCreating(false) }}
        />
      )}
      {error && <PageMessage error>{error}</PageMessage>}
      {loading ? <PageMessage>Loading your organizations…</PageMessage> : organizations.length ? (
        <div className="management-list">
          {organizations.map((organization) => (
            <article className="management-card" key={organization._id}>
              <div className="management-info">
                <span className={`status-pill status-${organization.status}`}>{organization.status}</span>
                <h2>{organization.name}</h2>
                <p>{organization.contactEmail}</p>
              </div>
              <div className="management-actions">
                {organization.status === 'active' && (
                  <Link className="button button-outline" to={`/organizations/${organization._id}`}>
                    Public profile
                  </Link>
                )}
                <button className="button button-outline" onClick={() => { setCreating(false); setEditing(organization) }}>
                  Edit
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>Create your organization first</h2>
          <p>Once created, it will appear in MongoDB and can be attached to events.</p>
        </div>
      )}
    </section>
  )
}
