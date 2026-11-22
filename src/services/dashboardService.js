import { ENDPOINTS } from '../config'
import { request } from './api'

export const dashboardService = {
  customer: () => request.get(ENDPOINTS.dashboard.customer),
  admin: () => request.get(ENDPOINTS.dashboard.admin),
}

export default dashboardService
