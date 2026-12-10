import api from '../api'

export const listEvents = (params) => api.get('/events', { params })
export const getEvent = (eventId) => api.get(`/events/${eventId}`)
export const listMyEvents = () => api.get('/events/mine')
export const createEvent = (event) => api.post('/events', event)
export const updateEvent = (eventId, changes) => api.patch(`/events/${eventId}`, changes)
export const updateEventStatus = (eventId, status) =>
  api.patch(`/events/${eventId}/status`, { status })
export const listEventRegistrations = (eventId) => api.get(`/events/${eventId}/registrations`)
