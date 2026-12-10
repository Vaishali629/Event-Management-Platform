import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://event-management-platform-ur8j.onrender.com/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('event-platform-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  if (config.data instanceof FormData) config.headers.delete('Content-Type')
  return config
})

export const getMediaUrl = (path) => {
  if (!path) return ''
  try {
    return new URL(path, new URL(api.defaults.baseURL, window.location.origin)).toString()
  } catch {
    return path
  }
}

export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong. Please try again.'

export default api
