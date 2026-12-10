import api from '../api'

export const listUsers = () => api.get('/admin/users', { params: { limit: 50 } })
export const updateUser = (userId, changes) => api.patch(`/admin/users/${userId}`, changes)
export const listAllEvents = () => api.get('/admin/events', { params: { limit: 50 } })
export const listAllOrganizations = () =>
  api.get('/admin/organizations', { params: { limit: 50 } })
export const moderateOrganization = (organizationId, status) =>
  api.patch(`/admin/organizations/${organizationId}/status`, { status })
export const moderateEvent = (eventId, status) =>
  api.patch(`/admin/events/${eventId}/status`, { status })
