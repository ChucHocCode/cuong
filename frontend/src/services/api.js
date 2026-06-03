import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

const unwrap = (res) => res.data.data

// Auth
export const login = (data) => api.post('/auth/login', data).then((r) => r.data.data)
export const register = (data) => api.post('/auth/register', data).then((r) => r.data.data)
export const logout = () => api.post('/auth/logout')

// Dashboard
export const getDashboardStats = () => api.get('/dashboard/stats').then(unwrap)
export const getRecentSessions = (limit = 10) =>
  api.get(`/dashboard/recent-sessions?limit=${limit}`).then(unwrap)

// Parking Operations
export const vehicleEntry = (data) => api.post('/parking/entry', data).then(unwrap)
export const vehicleExit = (data) => api.post('/parking/exit', data).then(unwrap)
export const getSessions = (params) => api.get('/parking/sessions', { params }).then(unwrap)
export const getSessionById = (id) => api.get(`/parking/sessions/${id}`).then(unwrap)
export const getRecentParkingSessions = (limit = 10) =>
  api.get(`/parking/sessions/recent?limit=${limit}`).then(unwrap)

// Users
export const getUsers = () => api.get('/users').then(unwrap)
export const getUserById = (id) => api.get(`/users/${id}`).then(unwrap)
export const createUser = (data) => api.post('/users', data).then(unwrap)
export const updateUser = (id, data) => api.put(`/users/${id}`, data).then(unwrap)
export const deleteUser = (id) => api.delete(`/users/${id}`)

// Pricing
export const getPricing = () => api.get('/pricing').then(unwrap)
export const updatePricing = (id, data) => api.put(`/pricing/${id}`, data).then(unwrap)

// Reports
export const getRevenueReport = (params) => api.get('/reports/revenue', { params }).then(unwrap)
export const exportExcel = (params) =>
  api.get('/reports/export/excel', { params, responseType: 'blob' })

// Audit Logs
export const getAuditLogs = (params) => api.get('/audit-logs', { params }).then(unwrap)

// Parking Availability (for customers)
export const getAvailability = () => api.get('/parking/availability').then(unwrap)

export default api
