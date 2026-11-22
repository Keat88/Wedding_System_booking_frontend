import { ENDPOINTS } from '../config'
import { createCrudService, request } from './api'

const crud = createCrudService(ENDPOINTS.venues)

export const venueService = {
  ...crud,
  featured: () => request.get(ENDPOINTS.venues, { params: { featured: true } }),
  checkAvailability: (payload) => request.post(ENDPOINTS.availability, payload),
}

export default venueService
