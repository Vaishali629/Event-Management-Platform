import { useState } from 'react'
import { getErrorMessage } from '../../api'
import {
  createOrganization,
  updateOrganization,
} from '../../services/organizationService'
import PageMessage from '../ui/PageMessage'
import ImageUploadField from '../ui/ImageUploadField'

export default function OrganizationForm({ organization, onSaved, onCancel }) {
  const [logo, setLogo] = useState(null)
  const [form, setForm] = useState({
    name: organization?.name || '',
    description: organization?.description || '',
    contactEmail: organization?.contactEmail || '',
    website: organization?.website || '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const payload = new FormData()
      Object.entries(form).forEach(([field, value]) => payload.append(field, value))
      if (logo) payload.append('logo', logo)
      if (organization) await updateOrganization(organization._id, payload)
      else await createOrganization(payload)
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
          <span className="eyebrow">{organization ? 'Update profile' : 'Set up your organization'}</span>
          <h2>{organization ? 'Edit organization' : 'Create organization'}</h2>
        </div>
        {onCancel && (
          <button className="button button-quiet" type="button" onClick={onCancel}>Close</button>
        )}
      </div>
      {error && <PageMessage error>{error}</PageMessage>}
      <label>
        <span>Organization name</span>
        <input
          required
          minLength="2"
          maxLength="120"
          value={form.name}
          onChange={(event) => update('name', event.target.value)}
        />
      </label>
      <ImageUploadField
        name="logo"
        label="Organization logo"
        file={logo}
        currentImage={organization?.logoUrl}
        required={!organization?.logoUrl}
        onChange={setLogo}
      />
      <label>
        <span>Description</span>
        <textarea
          required
          minLength="10"
          maxLength="3000"
          rows="4"
          value={form.description}
          onChange={(event) => update('description', event.target.value)}
        />
      </label>
      <label>
        <span>Public contact email</span>
        <input
          required
          type="email"
          value={form.contactEmail}
          onChange={(event) => update('contactEmail', event.target.value)}
        />
      </label>
      <label>
        <span>Website (optional)</span>
        <input
          type="url"
          placeholder="https://example.com"
          value={form.website}
          onChange={(event) => update('website', event.target.value)}
        />
      </label>
      <button className="button button-primary" disabled={busy}>
        {busy ? 'Saving…' : organization ? 'Save organization' : 'Create organization'}
      </button>
    </form>
  )
}
