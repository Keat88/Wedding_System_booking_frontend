import i18n from '../i18n'
import { db, getDb } from './mockData'

const clone = (value) =>
  typeof structuredClone === 'function'
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value))

const ok = (data, status = 200, config) =>
  Promise.resolve({ data: clone(data), status, statusText: 'OK', headers: {}, config })

const fail = (status, message, errors, config) => {
  const error = new Error(message)
  error.response = { status, data: { message, errors }, headers: {}, config }
  error.config = config
  return Promise.reject(error)
}

const parseBody = (config) => {
  if (!config.data) return {}
  if (typeof config.data === 'object') return config.data
  try {
    return JSON.parse(config.data)
  } catch {
    return {}
  }
}

const tokenUser = (config) => {
  const auth = config.headers?.Authorization || config.headers?.authorization
  if (!auth) return null
  const token = String(auth).replace(/^Bearer\s+/i, '')
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    return JSON.parse(decodeURIComponent(escape(atob(parts[1]))))
  } catch {
    try {
      return JSON.parse(atob(parts[1]))
    } catch {
      return null
    }
  }
}

const makeToken = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role, name: user.name }
  return `mock.${btoa(unescape(encodeURIComponent(JSON.stringify(payload))))}.mock`
}

const authPayload = (user, message) => ({
  accessToken: makeToken(user),
  refreshToken: makeToken(user),
  tokenType: 'Bearer',
  expiresIn: 3600,
  user: { id: user.id, name: user.name, email: user.email, role: user.role },
  message,
})

const query = (config, key) => config.params?.[key]
const collection = (name) => db[name]
const findById = (name, id) =>
  collection(name).find((item) => String(item.id) === String(id))

const nextId = (name) => Math.max(0, ...collection(name).map((item) => Number(item.id) || 0)) + 1

const searchText = (item, term) =>
  !term ||
  Object.values(item)
    .filter((value) => typeof value === 'string')
    .join(' ')
    .toLowerCase()
    .includes(String(term).toLowerCase())

function crud(name, path, config, method) {
  const id = config.url.split('/')[2]

  if (method === 'get' && !id) {
    let items = clone(collection(name))
    const term = query(config, 'search')
    if (term) items = items.filter((item) => searchText(item, term))
    if (query(config, 'active') === 'true') items = items.filter((item) => item.active)
    if (query(config, 'featured') === 'true') items = items.filter((item) => item.featured)
    if (query(config, 'category')) {
      items = items.filter((item) => item.category === query(config, 'category'))
    }
    return ok(items, 200, config)
  }

  if (method === 'get' && id) {
    const item = findById(name, id)
    return item ? ok(item, 200, config) : fail(404, i18n.t('messages.error.recordNotFound'), null, config)
  }

  if (method === 'post') {
    const body = parseBody(config)
    const item = { ...body, id: nextId(name), active: body.active ?? true }
    collection(name).push(item)
    return ok(item, 201, config)
  }

  if ((method === 'put' || method === 'patch') && id) {
    const item = findById(name, id)
    if (!item) return fail(404, i18n.t('messages.error.recordNotFound'), null, config)
    Object.assign(item, parseBody(config))
    return ok(item, 200, config)
  }

  if (method === 'delete' && id) {
    const index = collection(name).findIndex((item) => String(item.id) === String(id))
    if (index < 0) return fail(404, i18n.t('messages.error.recordNotFound'), null, config)
    collection(name).splice(index, 1)
    return ok({ success: true }, 200, config)
  }

  return fail(405, i18n.t('messages.error.methodNotAllowed'), null, config)
}

function customerDashboard(user) {
  const mine = db.bookings.filter((booking) => booking.customerId === user.id)
  const upcoming = mine
    .filter((booking) => new Date(booking.date) >= new Date() && booking.status !== 'CANCELLED')
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0]
  const paid = mine.reduce((sum, booking) => sum + booking.depositPaid, 0)
  const total = mine.reduce((sum, booking) => sum + booking.totalPrice, 0)
  const completed = db.checklist.filter((item) => item.completed).length

  return {
    totalBookings: mine.length,
    upcomingWedding: upcoming || null,
    activeBookings: mine.filter((booking) => ['PENDING', 'CONFIRMED'].includes(booking.status)).length,
    paymentSummary: { paid, outstanding: Math.max(0, total - paid), total },
    preparationProgress: {
      completed,
      total: db.checklist.length,
      percentage: Math.round((completed / db.checklist.length) * 100),
    },
    recentNotifications: clone(db.notifications.slice(0, 4)),
    recentBookings: clone(mine.slice(0, 5)),
  }
}

function adminDashboard() {
  const verified = db.payments
    .filter((payment) => payment.status === 'VERIFIED')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const monthly = [
    { month: 'Jun', revenue: 620000, bookings: 3 },
    { month: 'Jul', revenue: 495000, bookings: 2 },
    { month: 'Aug', revenue: 870000, bookings: 4 },
    { month: 'Sep', revenue: 640000, bookings: 3 },
    { month: 'Oct', revenue: 1150000, bookings: 5 },
    { month: 'Nov', revenue: 980000, bookings: 4 },
  ]

  return {
    totalRevenue: verified,
    totalBookings: db.bookings.length,
    pendingBookings: db.bookings.filter((booking) => booking.status === 'PENDING').length,
    confirmedWeddings: db.bookings.filter((booking) => booking.status === 'CONFIRMED').length,
    totalCustomers: db.customers.length,
    upcomingWeddings: db.bookings.filter(
      (booking) => new Date(booking.date) >= new Date() && booking.status !== 'CANCELLED',
    ).length,
    revenueSeries: monthly,
    bookingSeries: monthly.map((item) => ({ month: item.month, bookings: item.bookings, confirmed: Math.round(item.bookings * 0.7) })),
    popularPackages: db.packages
      .map((item) => ({
        name: item.name,
        bookings: db.bookings.filter((booking) => booking.packageId === item.id).length,
        revenue: db.bookings
          .filter((booking) => booking.packageId === item.id)
          .reduce((sum, booking) => sum + booking.totalPrice, 0),
      }))
      .filter((item) => item.bookings > 0),
    venueUtilization: db.venues.map((item) => ({
      name: item.name,
      bookings: db.bookings.filter((booking) => booking.venueId === item.id).length,
      capacity: item.capacity,
    })),
    paymentSummary: {
      verified,
      pendingVerification: db.payments
        .filter((payment) => payment.status === 'PENDING_VERIFICATION')
        .reduce((sum, payment) => sum + payment.amount, 0),
      outstanding: db.bookings.reduce(
        (sum, booking) => sum + Math.max(0, booking.totalPrice - booking.depositPaid),
        0,
      ),
    },
    recentBookings: clone(db.bookings.slice(0, 5)),
    recentPayments: clone(db.payments.slice(0, 5)),
  }
}

export default function mockAdapter(config) {
  const db = getDb()
  const method = (config.method || 'get').toLowerCase()
  const path = String(config.url || '').replace(/\/+$/, '')
  const user = tokenUser(config)
  const body = parseBody(config)
  const segments = path.split('/').filter(Boolean)

  if (method === 'post' && path === '/auth/login') {
    const found = db.users.find(
      (item) => item.email.toLowerCase() === String(body.email || '').toLowerCase() && item.password === body.password,
    )
    if (!found) return fail(401, i18n.t('messages.auth.invalidCredentials'), null, config)
    return ok(authPayload(found), 200, config)
  }

  if (method === 'post' && path === '/auth/register') {
    if (db.users.some((item) => item.email.toLowerCase() === String(body.email || '').toLowerCase())) {
      return fail(409, i18n.t('messages.auth.emailExists'), { email: i18n.t('validation.email.registered') }, config)
    }
    const created = {
      id: nextId('users'),
      name: body.name,
      email: body.email,
      password: body.password,
      role: 'CUSTOMER',
      status: 'ACTIVE',
      lastLogin: null,
    }
    db.users.push(created)
    return ok(authPayload(created, i18n.t('messages.auth.accountCreated')), 201, config)
  }

  if (method === 'post' && path === '/auth/refresh') return ok(authPayload(user || db.users[0]), 200, config)
  if (method === 'post' && path === '/auth/logout') return ok({ success: true }, 200, config)
  if (method === 'get' && path === '/auth/me') {
    return user ? ok({ id: user.id, name: user.name, email: user.email, role: user.role }, 200, config) : fail(401, i18n.t('messages.error.unauthorized'), null, config)
  }

  if (method === 'get' && path === '/dashboard/customer') return ok(customerDashboard(user || db.users[2]), 200, config)
  if (method === 'get' && path === '/dashboard/admin') return ok(adminDashboard(), 200, config)

  if (method === 'get' && path === '/reports/revenue') return ok(adminDashboard().revenueSeries, 200, config)
  if (method === 'get' && path === '/reports/bookings') return ok(adminDashboard().bookingSeries, 200, config)
  if (method === 'get' && path === '/reports/packages') return ok(adminDashboard().popularPackages, 200, config)
  if (method === 'get' && path === '/reports/venues') return ok(adminDashboard().venueUtilization, 200, config)
  if (method === 'get' && path === '/reports/payments') return ok(adminDashboard().paymentSummary, 200, config)

  if (method === 'post' && path === '/contact') {
    db.contacts.push({ ...body, id: nextId('contacts'), createdAt: new Date().toISOString() })
    return ok({ success: true, reference: `ENQ-${String(db.contacts.length).padStart(4, '0')}` }, 201, config)
  }

  if (method === 'post' && path === '/bookings/availability') {
    const conflicts = db.bookings.filter(
      (booking) =>
        booking.date === body.date &&
        Number(booking.venueId) === Number(body.venueId) &&
        !['CANCELLED', 'REJECTED'].includes(booking.status),
    )
    return ok({ available: conflicts.length === 0, conflicts: clone(conflicts) }, 200, config)
  }

  if (method === 'post' && path === '/bookings') {
    const pkg = findById('packages', body.packageId)
    const venue = findById('venues', body.venueId)
    const serviceIds = body.serviceIds || []
    const serviceTotal = serviceIds.reduce((sum, id) => sum + (findById('services', id)?.price || 0), 0)
    const totalPrice = (pkg?.price || 0) + (venue?.price || 0) + serviceTotal
    const created = {
      ...body,
      id: nextId('bookings'),
      reference: `EA-2027-${String(db.bookings.length + 1).padStart(3, '0')}`,
      customerId: user?.id || 3,
      customerName: user?.name || body.brideName,
      packageName: pkg?.name || '',
      venueName: venue?.name || '',
      services: serviceIds.map((id) => findById('services', id)?.name).filter(Boolean),
      status: 'PENDING',
      totalPrice,
      depositRequired: Math.round(totalPrice * (db.settings.depositPercentage / 100)),
      depositPaid: 0,
      paymentStatus: 'PENDING',
      createdAt: new Date().toISOString(),
    }
    db.bookings.push(created)
    return ok(created, 201, config)
  }

  if (segments[0] === 'bookings' && segments.length >= 3) {
    const booking = findById('bookings', segments[1])
    if (!booking) return fail(404, i18n.t('messages.error.bookingNotFound'), null, config)
    if (segments[2] === 'status' && (method === 'patch' || method === 'put')) {
      if (!body.status) return fail(400, i18n.t('validation.status.required'), { status: i18n.t('validation.status.required') }, config)
      booking.status = body.status
      if (body.reason) booking.rejectionReason = body.reason
      return ok(booking, 200, config)
    }
    if (segments[2] === 'cancel-request' && method === 'post') {
      booking.status = 'CANCELLATION_REQUESTED'
      booking.cancellationReason = body.reason || ''
      return ok(booking, 200, config)
    }
  }

  if (segments[0] === 'bookings' && segments[1] && method === 'get') {
    const booking = findById('bookings', segments[1])
    return booking ? ok(booking, 200, config) : fail(404, i18n.t('messages.error.bookingNotFound'), null, config)
  }

  if (path === '/bookings' && method === 'get') {
    let items = clone(db.bookings)
    const customerId = query(config, 'customerId') || user?.id
    if (user?.role === 'CUSTOMER' || customerId) {
      items = items.filter((booking) => String(booking.customerId) === String(customerId))
    }
    if (query(config, 'status')) items = items.filter((booking) => booking.status === query(config, 'status'))
    if (query(config, 'from')) items = items.filter((booking) => booking.date >= query(config, 'from'))
    if (query(config, 'to')) items = items.filter((booking) => booking.date <= query(config, 'to'))
    return ok(items, 200, config)
  }

  if (segments[0] === 'payments' && segments[2] === 'verify' && (method === 'patch' || method === 'put')) {
    const payment = findById('payments', segments[1])
    if (!payment) return fail(404, i18n.t('messages.error.paymentNotFound'), null, config)
    payment.status = 'VERIFIED'
    payment.verifiedAt = new Date().toISOString()
    const booking = findById('bookings', payment.bookingId)
    if (booking) {
      booking.depositPaid += payment.amount
      booking.paymentStatus = booking.depositPaid >= booking.totalPrice ? 'PAID' : 'PARTIAL'
    }
    return ok(payment, 200, config)
  }

  if (path === '/payments' && method === 'get') {
    let items = clone(db.payments)
    if (user?.role === 'CUSTOMER') {
      const ids = db.bookings.filter((booking) => booking.customerId === user.id).map((booking) => booking.id)
      items = items.filter((payment) => ids.includes(payment.bookingId))
    }
    if (query(config, 'status')) items = items.filter((payment) => payment.status === query(config, 'status'))
    return ok(items, 200, config)
  }

  if (path === '/payments' && method === 'post') {
    const payment = { ...body, id: nextId('payments'), status: 'PENDING_VERIFICATION', submittedAt: new Date().toISOString(), verifiedAt: null }
    db.payments.push(payment)
    return ok(payment, 201, config)
  }

  if (path === '/schedules' && method === 'get') {
    let items = clone(db.schedules)
    if (user?.role === 'CUSTOMER') {
      const ids = db.bookings.filter((booking) => booking.customerId === user.id).map((booking) => booking.id)
      items = items.filter((item) => ids.includes(item.bookingId))
    }
    return ok(items, 200, config)
  }

  if (path === '/checklist' && method === 'get') return ok(clone(db.checklist), 200, config)
  if (segments[0] === 'checklist' && segments[1] && ['patch', 'put'].includes(method)) {
    const item = findById('checklist', segments[1])
    if (!item) return fail(404, i18n.t('messages.error.checklistItemNotFound'), null, config)
    Object.assign(item, body)
    return ok(item, 200, config)
  }

  if (path === '/notifications' && method === 'get') return ok(clone(db.notifications), 200, config)
  if (segments[0] === 'notifications' && segments[2] === 'read' && ['patch', 'put'].includes(method)) {
    const item = findById('notifications', segments[1])
    if (!item) return fail(404, i18n.t('messages.error.notificationNotFound'), null, config)
    item.read = true
    return ok(item, 200, config)
  }

  if (path === '/profile' && method === 'get') {
    const found = db.users.find((item) => item.id === user?.id) || db.users[2]
    const safe = { ...found }
    delete safe.password
    return ok(safe, 200, config)
  }

  if (path === '/profile' && ['put', 'patch'].includes(method)) {
    const found = db.users.find((item) => item.id === user?.id) || db.users[2]
    Object.assign(found, body)
    const safe = { ...found }
    delete safe.password
    return ok(safe, 200, config)
  }

  if (path === '/settings' && method === 'get') return ok(clone(db.settings), 200, config)
  if (path === '/settings' && ['put', 'patch'].includes(method)) {
    Object.assign(db.settings, body)
    return ok(clone(db.settings), 200, config)
  }

  const crudMap = {
    packages: 'packages',
    venues: 'venues',
    services: 'services',
    gallery: 'gallery',
    testimonials: 'testimonials',
    customers: 'customers',
    vendors: 'vendors',
    users: 'users',
    schedules: 'schedules',
  }
  const resource = crudMap[segments[0]]
  if (resource && segments.length <= 2) return crud(resource, path, config, method)

  return fail(404, i18n.t('messages.error.noMockRoute', { method: method.toUpperCase(), path }), null, config)
}
