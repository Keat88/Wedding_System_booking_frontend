import { ENDPOINTS } from '../config'
import { createCrudService, request } from './api'

export const adminService = {
  customers: createCrudService(ENDPOINTS.customers),
  vendors: createCrudService(ENDPOINTS.vendors),
  users: createCrudService(ENDPOINTS.users),
  revenue: () => request.get(ENDPOINTS.reports.revenue),
  bookingStats: () => request.get(ENDPOINTS.reports.bookings),
  popularPackages: () => request.get(ENDPOINTS.reports.packages),
  venueUtilization: () => request.get(ENDPOINTS.reports.venues),
  paymentSummary: () => request.get(ENDPOINTS.reports.payments),
  settings: () => request.get(ENDPOINTS.settings),
  updateSettings: (payload) => request.put(ENDPOINTS.settings, payload),
}

export default adminService
