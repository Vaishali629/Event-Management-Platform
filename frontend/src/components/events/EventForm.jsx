import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../../api'
import { createEvent, updateEvent } from '../../services/eventService'
import { listMyOrganizations } from '../../services/organizationService'
import { toDateInput } from '../../utils/date'
import PageMessage from '../ui/PageMessage'
import ImageUploadField from '../ui/ImageUploadField'

export default function EventForm({ initialEvent, onSaved, onCancel }) {
  const [form, setForm] = useState(() => ({
    title: initialEvent?.title || '',
    description: initialEvent?.description || '',
    format: initialEvent?.format || 'in-person',
    venueName: initialEvent?.venueName || '',
    address: initialEvent?.address || '',
    meetingUrl: initialEvent?.meetingUrl || '',
    startsAt: toDateInput(initialEvent?.startsAt),
    endsAt: toDateInput(initialEvent?.endsAt),
    capacity: initialEvent?.capacity || 25,
    organizationId: initialEvent?.organization?._id || initialEvent?.organization || '',
  }))
  const [organizations, setOrganizations] = useState([])
  const [organizationsLoading, setOrganizationsLoading] = useState(true)
  const [organizationsError, setOrganizationsError] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [eventLogo, setEventLogo] = useState(null)
  const [bannerImage, setBannerImage] = useState(null)

  useEffect(() => {
    let active = true
    listMyOrganizations()
      .then(({ data }) => {
        if (active) setOrganizations(data.data.organizations)
      })
      .catch((requestError) => {
        if (active) setOrganizationsError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setOrganizationsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const payload = new FormData()
    Object.entries({
      ...form,
      capacity: Number(form.capacity),
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: new Date(form.endsAt).toISOString(),
    }).forEach(([field, value]) => payload.append(field, value))
    if (eventLogo) payload.append('eventLogo', eventLogo)
    if (bannerImage) payload.append('bannerImage', bannerImage)

    try {
      if (initialEvent) await updateEvent(initialEvent._id, payload)
      else await createEvent(payload)
      onSaved()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="form-card event-form" onSubmit={submit}>
      <div className="form-heading">
        <div>
          <span className="eyebrow">{initialEvent ? 'Update your listing' : 'Bring people together'}</span>
          <h2>{initialEvent ? 'Edit event' : 'Create an event'}</h2>
        </div>
        {onCancel && (
          <button className="button button-quiet" type="button" onClick={onCancel}>Close</button>
        )}
      </div>
      {error && <PageMessage error>{error}</PageMessage>}
      {organizationsError && <PageMessage error>{organizationsError}</PageMessage>}
      {organizations.length === 0 && !organizationsLoading && (
        <PageMessage>
          Create an organization before publishing events.{' '}
          <Link to="/dashboard/organizations">Manage organizations</Link>
        </PageMessage>
      )}
      <label>
        <span>Organization</span>
        <select
          required
          value={form.organizationId}
          disabled={organizationsLoading || organizations.length === 0}
          onChange={(event) => update('organizationId', event.target.value)}
        >
          <option value="">Select an organization</option>
          {organizations.map((organization) => (
            <option
              key={organization._id}
              value={organization._id}
              disabled={organization.status !== 'active'}
            >
              {organization.name}{organization.status === 'suspended' ? ' (suspended)' : ''}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Event title</span>
        <input
          required
          minLength="3"
          maxLength="160"
          value={form.title}
          onChange={(event) => update('title', event.target.value)}
        />
      </label>
      <label>
        <span>Description</span>
        <textarea
          required
          minLength="10"
          maxLength="10000"
          rows="5"
          value={form.description}
          onChange={(event) => update('description', event.target.value)}
        />
      </label>
      <div className="form-row">
        <ImageUploadField
          label="Event logo"
          file={eventLogo}
          currentImage={initialEvent?.eventLogoUrl}
          required={!initialEvent?.eventLogoUrl}
          onChange={setEventLogo}
        />
        <ImageUploadField
          label="Event banner"
          file={bannerImage}
          currentImage={initialEvent?.bannerImageUrl}
          required={!initialEvent?.bannerImageUrl}
          onChange={setBannerImage}
        />
      </div>
      <label>
        <span>Event format</span>
        <select value={form.format} onChange={(event) => update('format', event.target.value)}>
          <option value="in-person">In person</option>
          <option value="online">Online</option>
        </select>
      </label>
      {form.format === 'in-person' ? (
        <>
          <label>
            <span>Venue name</span>
            <input required value={form.venueName} onChange={(event) => update('venueName', event.target.value)} />
          </label>
          <label>
            <span>Address</span>
            <input required value={form.address} onChange={(event) => update('address', event.target.value)} />
          </label>
        </>
      ) : (
        <label>
          <span>Meeting URL</span>
          <input
            required
            type="url"
            value={form.meetingUrl}
            onChange={(event) => update('meetingUrl', event.target.value)}
            placeholder="https://"
          />
        </label>
      )}
      <div className="form-row">
        <label>
          <span>Starts</span>
          <input required type="datetime-local" value={form.startsAt} onChange={(event) => update('startsAt', event.target.value)} />
        </label>
        <label>
          <span>Ends</span>
          <input required type="datetime-local" value={form.endsAt} onChange={(event) => update('endsAt', event.target.value)} />
        </label>
      </div>
      <label>
        <span>Attendee capacity</span>
        <input
          required
          type="number"
          min="1"
          max="100000"
          value={form.capacity}
          onChange={(event) => update('capacity', event.target.value)}
        />
      </label>
      <button className="button button-primary" disabled={busy || organizationsLoading || organizations.length === 0}>
        {busy ? 'Saving…' : initialEvent ? 'Save changes' : 'Publish event'}
      </button>
    </form>
  )
}
