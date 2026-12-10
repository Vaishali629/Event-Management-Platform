import api from '../api'

export const listPublicOrganizations = (params) => api.get('/organizations', { params })
export const getPublicOrganization = (organizationId) => api.get(`/organizations/${organizationId}`)
export const listMyOrganizations = (params = { limit: 50 }) =>
  api.get('/organizations/mine', { params })
export const createOrganization = (organization) => api.post('/organizations', organization)
export const updateOrganization = (organizationId, changes) =>
  api.patch(`/organizations/${organizationId}`, changes)
