import axios from 'axios'
import i18n from '../i18n'
import { API_BASE_URL, ENDPOINTS, TOKEN_KEYS, USE_MOCK } from '../config'
import mockAdapter from './mockAdapter'

const errorKeysByCode = {
  INVALID_CREDENTIALS: 'messages.auth.invalidCredentials',
  EMAIL_ALREADY_REGISTERED: 'validation.email.registered',
  ACCOUNT_EXISTS: 'messages.auth.emailExists',
  UNAUTHORIZED: 'messages.error.unauthorized',
  FORBIDDEN: 'messages.error.unauthorized',
  METHOD_NOT_ALLOWED: 'messages.error.methodNotAllowed',
  RECORD_NOT_FOUND: 'messages.error.recordNotFound',
  NOT_FOUND: 'messages.error.recordNotFound',
  BOOKING_NOT_FOUND: 'messages.error.bookingNotFound',
  PAYMENT_NOT_FOUND: 'messages.error.paymentNotFound',
  CHECKLIST_ITEM_NOT_FOUND: 'messages.error.checklistItemNotFound',
  NOTIFICATION_NOT_FOUND: 'messages.error.notificationNotFound',
  STATUS_REQUIRED: 'validation.status.required',
}

const errorKeysByMessage = {
  'invalid email or password': 'messages.auth.invalidCredentials',
  'email is already registered': 'validation.email.registered',
  'an account with this email already exists': 'messages.auth.emailExists',
  unauthorized: 'messages.error.unauthorized',
  'method not allowed': 'messages.error.methodNotAllowed',
  'record not found': 'messages.error.recordNotFound',
  'booking not found': 'messages.error.bookingNotFound',
  'payment not found': 'messages.error.paymentNotFound',
  'checklist item not found': 'messages.error.checklistItemNotFound',
  'notification not found': 'messages.error.notificationNotFound',
  'status is required': 'validation.status.required',
}

const errorKeysByStatus = {
  401: 'messages.error.unauthorized',
  404: 'messages.error.recordNotFound',
  405: 'messages.error.methodNotAllowed',
}

function localizedApiMessage(data, status) {
  const payload = typeof data === 'string' ? { message: data } : data || {}
  const code = String(payload.code || payload.errorCode || payload.error || '').toUpperCase()
  const messages = [payload.message, payload.error]
    .filter((value) => typeof value === 'string')
    .map((value) => value.trim().toLowerCase().replace(/[.!?]+$/, ''))
  const key =
    errorKeysByCode[code] ||
    messages.map((value) => errorKeysByMessage[value]).find(Boolean) ||
    errorKeysByStatus[status]
  return key ? i18n.t(key) : ''
}

export const tokenStorage = {
  getAccess: () => localStorage.getItem(TOKEN_KEYS.access),
  getRefresh: () => localStorage.getItem(TOKEN_KEYS.refresh),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem(TOKEN_KEYS.user) || 'null')
    } catch {
      return null
    }
  },
  setSession: ({ accessToken, refreshToken, user }) => {
    if (accessToken) localStorage.setItem(TOKEN_KEYS.access, accessToken)
    if (refreshToken) localStorage.setItem(TOKEN_KEYS.refresh, refreshToken)
    if (user) localStorage.setItem(TOKEN_KEYS.user, JSON.stringify(user))
  },
  clear: () => {
    Object.values(TOKEN_KEYS).forEach((key) => localStorage.removeItem(key))
  },
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
  ...(USE_MOCK ? { adapter: mockAdapter } : {}),
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshPromise = null

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = axios
      .create({ baseURL: API_BASE_URL, timeout: 15000 })
      .post(ENDPOINTS.auth.refresh, { refreshToken: tokenStorage.getRefresh() })
      .then((response) => {
        tokenStorage.setSession(response.data)
        return response.data.accessToken
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const status = error.response?.status
    const isAuthRoute = String(original?.url || '').startsWith('/auth/')

    if (status === 401 && original && !isAuthRoute && !original._retry && tokenStorage.getRefresh()) {
      original._retry = true
      try {
        const token = await refreshSession()
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      } catch {
        tokenStorage.clear()
        window.dispatchEvent(new CustomEvent('everafter:unauthorized'))
      }
    }

    if (status === 401 && !isAuthRoute && !tokenStorage.getRefresh()) {
      tokenStorage.clear()
      window.dispatchEvent(new CustomEvent('everafter:unauthorized'))
    }

    const data = error.response?.data
    const message =
      localizedApiMessage(data, status) ||
      (typeof data === 'string' ? data : data?.message || data?.error) ||
      error.message ||
      i18n.t('common.error.requestFailed')
    const normalized = new Error(message)
    normalized.status = status
    normalized.errors = data?.errors || data?.fieldErrors || null
    normalized.response = error.response
    return Promise.reject(normalized)
  },
)

export const request = {
  get: (url, config) => api.get(url, config).then((response) => response.data),
  post: (url, data, config) => api.post(url, data, config).then((response) => response.data),
  put: (url, data, config) => api.put(url, data, config).then((response) => response.data),
  patch: (url, data, config) => api.patch(url, data, config).then((response) => response.data),
  delete: (url, config) => api.delete(url, config).then((response) => response.data),
}

export const createCrudService = (path) => ({
  list: (params) => request.get(path, { params }),
  get: (id) => request.get(`${path}/${id}`),
  create: (payload) => request.post(path, payload),
  update: (id, payload) => request.put(`${path}/${id}`, payload),
  remove: (id) => request.delete(`${path}/${id}`),
})

export default api
