import { ENDPOINTS } from '../config'
import { createCrudService, request } from './api'

const crud = createCrudService(ENDPOINTS.packages)

export const packageService = {
  ...crud,
  featured: () => request.get(ENDPOINTS.packages, { params: { featured: true } }),
  search: (term) => request.get(ENDPOINTS.packages, { params: { search: term } }),
}

export default packageService
