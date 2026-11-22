import { ENDPOINTS } from '../config'
import { request } from './api'

export const customerPortalService = {
  checklist: () => request.get(ENDPOINTS.checklist),
  updateChecklist: (id, payload) => request.patch(`${ENDPOINTS.checklist}/${id}`, payload),
  notifications: () => request.get(ENDPOINTS.notifications),
  markRead: (id) => request.patch(`${ENDPOINTS.notifications}/${id}/read`, {}),
  profile: () => request.get(ENDPOINTS.profile),
  updateProfile: (payload) => request.put(ENDPOINTS.profile, payload),
}

export default customerPortalService
