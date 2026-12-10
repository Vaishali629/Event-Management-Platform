import api from '../api'

export const getMyRegistration = (eventId) => api.get(`/registrations/${eventId}`)
export const registerForEvent = (eventId) => api.post(`/registrations/${eventId}`)
export const cancelRegistration = (eventId) => api.delete(`/registrations/${eventId}`)
export const listMyRegistrations = () => api.get('/registrations/mine')
