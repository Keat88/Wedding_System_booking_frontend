import { ENDPOINTS } from '../config'
import { createCrudService, request } from './api'

export const serviceService = createCrudService(ENDPOINTS.services)
export const galleryService = createCrudService(ENDPOINTS.gallery)
export const testimonialService = createCrudService(ENDPOINTS.testimonials)
export const scheduleService = createCrudService(ENDPOINTS.schedules)

export const contactService = {
  submit: (payload) => request.post(ENDPOINTS.contact, payload),
}

export default { serviceService, galleryService, testimonialService, scheduleService, contactService }
