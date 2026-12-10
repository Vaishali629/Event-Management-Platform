import api from '../api'

export const getCurrentUser = () => api.get('/auth/me')
export const signIn = (credentials) => api.post('/auth/login', credentials)
export const signUp = (details) => api.post('/auth/register', details)
