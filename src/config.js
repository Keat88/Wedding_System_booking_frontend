export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  packages: '/packages',
  venues: '/venues',
  services: '/services',
  gallery: '/gallery',
  testimonials: '/testimonials',
  contact: '/contact',
  bookings: '/bookings',
  availability: '/bookings/availability',
  payments: '/payments',
  customers: '/customers',
  vendors: '/vendors',
  users: '/users',
  schedules: '/schedules',
  checklist: '/checklist',
  notifications: '/notifications',
  profile: '/profile',
  dashboard: { customer: '/dashboard/customer', admin: '/dashboard/admin' },
  reports: {
    revenue: '/reports/revenue',
    bookings: '/reports/bookings',
    packages: '/reports/packages',
    venues: '/reports/venues',
    payments: '/reports/payments',
  },
  settings: '/settings',
}

export const TOKEN_KEYS = {
  access: 'everafter_access_token',
  refresh: 'everafter_refresh_token',
  user: 'everafter_user',
}

export const ROLES = {
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
  CUSTOMER: 'CUSTOMER',
}
