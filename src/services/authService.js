import { ENDPOINTS } from '../config'
import { request, tokenStorage } from './api'

export const authService = {
  login: async (credentials) => {
    const data = await request.post(ENDPOINTS.auth.login, credentials)
    tokenStorage.setSession(data)
    return data
  },
  register: async (payload) => {
    const data = await request.post(ENDPOINTS.auth.register, payload)
    tokenStorage.setSession(data)
    return data
  },
  logout: async () => {
    try {
      await request.post(ENDPOINTS.auth.logout)
    } finally {
      tokenStorage.clear()
    }
  },
  me: () => request.get(ENDPOINTS.auth.me),
  currentUser: () => tokenStorage.getUser(),
  isAuthenticated: () => Boolean(tokenStorage.getAccess()),
}

export default authService
