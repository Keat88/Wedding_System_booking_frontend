import { ENDPOINTS } from '../config'
import { createCrudService, request } from './api'

const crud = createCrudService(ENDPOINTS.payments)

export const paymentService = {
  ...crud,
  verify: (id) => request.patch(`${ENDPOINTS.payments}/${id}/verify`, {}),
  forCustomer: () => request.get(ENDPOINTS.payments),
  submit: (payload) => request.post(ENDPOINTS.payments, payload),
}

export default paymentService
