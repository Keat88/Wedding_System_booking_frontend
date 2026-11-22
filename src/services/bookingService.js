import { ENDPOINTS } from '../config'
import { createCrudService, request } from './api'

const crud = createCrudService(ENDPOINTS.bookings)

export const bookingService = {
  ...crud,
  checkAvailability: (payload) => request.post(ENDPOINTS.availability, payload),
  forCustomer: (customerId) => request.get(ENDPOINTS.bookings, { params: { customerId } }),
  requestCancellation: (id, reason) =>
    request.post(`${ENDPOINTS.bookings}/${id}/cancel-request`, { reason }),
  updateStatus: (id, status, reason) =>
    request.patch(`${ENDPOINTS.bookings}/${id}/status`, { status, reason }),
}

export default bookingService
