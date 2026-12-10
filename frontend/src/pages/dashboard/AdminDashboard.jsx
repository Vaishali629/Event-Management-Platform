import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../../api'
import PageMessage from '../../components/ui/PageMessage'
import {
  listAllEvents,
  listAllOrganizations,
  listUsers,
  moderateEvent,
  moderateOrganization,
  updateUser,
} from '../../services/adminService'
import { formatDate } from '../../utils/date'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [events, setEvents] = useState([])
  const [organizations, setOrganizations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [userResponse, eventResponse, organizationResponse] = await Promise.all([
        listUsers(),
        listAllEvents(),
        listAllOrganizations(),
      ])
      setUsers(userResponse.data.data.users)
      setEvents(eventResponse.data.data.events.map((event) => ({
        ...event,
        canPublish: Date.parse(event.startsAt) > Date.now(),
      })))
      setOrganizations(organizationResponse.data.data.organizations)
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

  const changeUser = async (user, changes) => {
    try {
      await updateUser(user._id, changes)
      await load()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  const changeEventStatus = async (event, status) => {
    try {
      await moderateEvent(event._id, status)
      await load()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  const changeOrganizationStatus = async (organization, status) => {
    try {
      await moderateOrganization(organization._id, status)
      await load()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Platform controls</span>
          <h1>Admin dashboard</h1>
        </div>
      </div>
      {error && <PageMessage error>{error}</PageMessage>}
      {loading ? <PageMessage>Loading platform data…</PageMessage> : (
        <>
          <section className="admin-block" aria-labelledby="admin-users-heading">
            <div className="subsection-heading">
              <h2 id="admin-users-heading">People</h2>
              <span>{users.length} accounts</span>
            </div>
            <div className="management-list">
              {users.map((person) => (
                <article className="management-card" key={person._id}>
                  <div className="management-info">
                    <h3>{person.name}</h3>
                    <p>{person.email} · {person.isActive ? 'Active' : 'Disabled'}</p>
                  </div>
                  {person.role !== 'admin' ? (
                    <div className="management-actions">
                      <label className="inline-control">
                        <span className="sr-only">Role for {person.name}</span>
                        <select
                          value={person.role}
                          onChange={(event) => changeUser(person, { role: event.target.value })}
                        >
                          <option value="attendee">Attendee</option>
                          <option value="organizer">Organizer</option>
                        </select>
                      </label>
                      <button
                        className={person.isActive ? 'button button-danger-quiet' : 'button button-outline'}
                        onClick={() => changeUser(person, { isActive: !person.isActive })}
                      >
                        {person.isActive ? 'Disable' : 'Restore'}
                      </button>
                    </div>
                  ) : <span className="status-pill status-published">Administrator</span>}
                </article>
              ))}
            </div>
          </section>

          <section className="admin-block" aria-labelledby="admin-organizations-heading">
            <div className="subsection-heading">
              <h2 id="admin-organizations-heading">Organizations</h2>
              <span>{organizations.length} organizations</span>
            </div>
            <div className="management-list">
              {organizations.map((organization) => (
                <article className="management-card" key={organization._id}>
                  <div className="management-info">
                    <span className={`status-pill status-${organization.status}`}>{organization.status}</span>
                    <h3>{organization.name}</h3>
                    <p>Owned by {organization.owner?.name} · {organization.contactEmail}</p>
                  </div>
                  <button
                    className={organization.status === 'active' ? 'button button-danger-quiet' : 'button button-outline'}
                    onClick={() => changeOrganizationStatus(
                      organization,
                      organization.status === 'active' ? 'suspended' : 'active',
                    )}
                  >
                    {organization.status === 'active' ? 'Suspend' : 'Restore'}
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="admin-block" aria-labelledby="admin-events-heading">
            <div className="subsection-heading">
              <h2 id="admin-events-heading">Events</h2>
              <span>{events.length} listings</span>
            </div>
            <div className="management-list">
              {events.map((event) => (
                <article className="management-card" key={event._id}>
                  <div className="management-info">
                    <span className={`status-pill status-${event.status}`}>{event.status}</span>
                    <h3>{event.title}</h3>
                    <p>
                      {event.organization?.name || 'No organization'} · By {event.organizer?.name} ·{' '}
                      {formatDate(event.startsAt)}
                    </p>
                  </div>
                  <div className="management-actions">
                    {event.status !== 'published' && (
                      <button
                        className="button button-primary"
                        disabled={!event.canPublish}
                        onClick={() => changeEventStatus(event, 'published')}
                      >
                        Publish
                      </button>
                    )}
                    {event.status === 'published' && (
                      <button className="button button-outline" onClick={() => changeEventStatus(event, 'unpublished')}>
                        Unpublish
                      </button>
                    )}
                    {event.status !== 'cancelled' && (
                      <button className="button button-danger-quiet" onClick={() => changeEventStatus(event, 'cancelled')}>
                        Cancel
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </section>
  )
}
