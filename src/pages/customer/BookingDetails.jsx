import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Users,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Field,
  LoadingState,
  Modal,
  StatusBadge,
  Textarea,
  TextRow,
} from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import bookingService from '../../services/bookingService'
import { scheduleService } from '../../services/catalogService'
import { formatCurrency, formatDate, formatDateTime, formatTime } from '../../utils/formatters'

const timeline = ['PENDING', 'CONFIRMED', 'COMPLETED']

const statusLabel = (t, value) => {
  const key = `status.${String(value || '').toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase())}`
  return t(key, { defaultValue: String(value || '').replace(/_/g, ' ') || t('common.emptyValue') })
}

export default function BookingDetails() {
  const { t } = useTranslation()
  const { id } = useParams()
  useDocumentTitle(t('customer.bookings.details.documentTitle'))
  const state = useFetch(() => bookingService.get(id), `booking-${id}`)
  const scheduleState = useFetch(() => scheduleService.list(), `booking-schedule-${id}`)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const booking = state.data

  const requestCancellation = async () => {
    if (!reason.trim()) {
      toast.error(t('messages.reasonRequired'))
      return
    }
    setSubmitting(true)
    try {
      await bookingService.requestCancellation(id, reason)
      toast.success(t('messages.success.cancellationRequested'))
      setCancelOpen(false)
      state.refetch()
    } catch (error) {
      toast.error(error.message || t('common.error.requestFailed'))
    } finally {
      setSubmitting(false)
    }
  }

  if (state.loading) return <LoadingState label={t('common.loading.booking')} />
  if (state.error || !booking) return <ErrorState error={state.error || { message: t('messages.error.bookingNotFound') }} onRetry={state.refetch} />

  const events = (scheduleState.data || []).filter((item) => String(item.bookingId) === String(booking.id))
  const balance = Math.max(0, (booking.totalPrice || 0) - (booking.depositPaid || 0))
  const activeStep = booking.status === 'COMPLETED' ? 2 : booking.status === 'CONFIRMED' ? 1 : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/customer/bookings" className="text-xs font-semibold uppercase tracking-widest text-muted hover:text-gold-dark">{t('customer.bookings.details.allBookings')}</Link>
          <h2 className="mt-2 text-2xl md:text-3xl">{booking.packageName}</h2>
          <p className="mt-1 text-sm text-muted">{t('customer.bookings.details.submittedMeta', { reference: booking.reference, date: formatDate(booking.createdAt) })}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge value={booking.status} label={statusLabel(t, booking.status)} />
          {['PENDING', 'CONFIRMED'].includes(booking.status) && (
            <Button variant="outline" size="sm" onClick={() => setCancelOpen(true)} icon={XCircle}>{t('common.actions.requestCancellation')}</Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-xl">{t('customer.bookings.details.status.title')}</h3>
            <div className="mt-7 flex items-start">
              {timeline.map((item, index) => (
                <div key={item} className="flex flex-1 flex-col items-center last:flex-none">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full border text-xs ${index <= activeStep ? 'border-gold bg-gold text-on-gold' : 'border-border text-muted'}`}>
                    {index < activeStep ? <CheckCircle2 size={18} /> : index + 1}
                  </span>
                  <span className={`mt-2 text-[0.62rem] font-semibold uppercase tracking-wider ${index <= activeStep ? 'text-fg' : 'text-muted'}`}>{statusLabel(t, item)}</span>
                  {index < timeline.length - 1 && <span className={`mb-7 ml-[50%] h-px w-full ${index < activeStep ? 'bg-gold' : 'bg-border'}`} />}
                </div>
              ))}
            </div>
            {booking.status === 'CANCELLATION_REQUESTED' && (
              <p className="mt-6 border border-gold/40 bg-surface-alt p-4 text-sm text-muted dark:bg-gold/10">{t('customer.bookings.details.cancellationPending')}</p>
            )}
            {booking.rejectionReason && <p className="mt-6 border border-rose bg-rose-light/40 p-4 text-sm text-rose-dark dark:bg-rose/10 dark:text-rose">{t('customer.bookings.details.reason', { reason: booking.rejectionReason })}</p>}
          </Card>

          <Card className="p-6">
            <h3 className="text-xl">{t('customer.bookings.details.celebration.title')}</h3>
            <div className="mt-5 grid gap-x-8 sm:grid-cols-2">
              <TextRow label={t('customer.bookings.details.celebration.bride')} value={booking.brideName} />
              <TextRow label={t('customer.bookings.details.celebration.groom')} value={booking.groomName} />
              <TextRow label={t('customer.bookings.details.celebration.package')} value={booking.packageName} />
              <TextRow label={t('customer.bookings.details.celebration.venue')} value={booking.venueName} />
              <TextRow label={t('customer.bookings.details.celebration.date')} value={formatDate(booking.date)} />
              <TextRow label={t('customer.bookings.details.celebration.time')} value={formatTime(booking.time)} />
              <TextRow label={t('customer.bookings.details.celebration.guests')} value={booking.guestCount} />
              <TextRow label={t('customer.bookings.details.celebration.contact')} value={booking.phone} />
            </div>
            {booking.notes && (
              <div className="mt-5 border-t border-border pt-5">
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">{t('customer.bookings.details.celebration.notes')}</p>
                <p className="mt-2 text-sm leading-relaxed text-fg">{booking.notes}</p>
              </div>
            )}
            {booking.services?.length > 0 && (
              <div className="mt-5 border-t border-border pt-5">
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">{t('customer.bookings.details.celebration.additionalServices')}</p>
                <div className="mt-2 flex flex-wrap gap-2">{booking.services.map((service) => <Badge key={service} tone="gold">{service}</Badge>)}</div>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl">{t('customer.bookings.details.schedule.title')}</h3>
              <Link to="/customer/schedule" className="link-underline">{t('customer.bookings.details.schedule.full')}</Link>
            </div>
            {events.length ? (
              <div className="mt-5 space-y-3">
                {events.map((event) => (
                  <div key={event.id} className="flex gap-4 border border-border p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-surface-alt text-gold-dark"><CalendarDays size={18} /></span>
                    <div>
                      <p className="text-sm font-medium text-fg">{event.title}</p>
                      <p className="mt-1 text-xs text-muted">{t('customer.bookings.details.schedule.eventMeta', { date: formatDate(event.date), time: formatTime(event.time), location: event.location })}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">{t('customer.bookings.details.schedule.empty')}</p>
            )}
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="p-6">
            <h3 className="text-xl">{t('customer.bookings.details.payment.title')}</h3>
            <div className="mt-5 text-sm">
              <TextRow label={t('customer.bookings.details.payment.totalEstimate')} value={formatCurrency(booking.totalPrice)} />
              <TextRow label={t('customer.bookings.details.payment.depositRequired')} value={formatCurrency(booking.depositRequired)} />
              <TextRow label={t('customer.bookings.details.payment.paid')} value={formatCurrency(booking.depositPaid)} />
              <TextRow label={t('customer.bookings.details.payment.balance')} value={formatCurrency(balance)} />
            </div>
            <StatusBadge value={booking.paymentStatus} label={statusLabel(t, booking.paymentStatus)} />
            <Link to="/customer/payments" className="btn btn-outline mt-6 w-full">{t('customer.bookings.details.payment.viewHistory')}</Link>
          </Card>

          <Card className="p-6">
            <h3 className="text-xl">{t('customer.bookings.details.glance.title')}</h3>
            <div className="mt-5 space-y-4 text-sm text-muted">
              {[
                { icon: CalendarDays, label: t('customer.bookings.details.glance.weddingDate'), value: formatDate(booking.date) },
                { icon: Clock, label: t('customer.bookings.details.glance.startTime'), value: formatTime(booking.time) },
                { icon: MapPin, label: t('customer.bookings.details.glance.venue'), value: booking.venueName },
                { icon: Users, label: t('customer.bookings.details.glance.guestCount'), value: booking.guestCount },
                { icon: CreditCard, label: t('customer.bookings.details.glance.created'), value: formatDateTime(booking.createdAt) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon size={16} className="mt-0.5 shrink-0 text-gold-dark" />
                  <div><p className="text-[0.6rem] uppercase tracking-wider">{label}</p><p className="mt-0.5 font-medium text-fg">{value}</p></div>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title={t('common.actions.requestCancellation')}
        subtitle={t('customer.bookings.details.modal.subtitle')}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>{t('customer.bookings.details.modal.keepBooking')}</Button>
            <Button variant="rose" onClick={requestCancellation} loading={submitting}>{t('customer.bookings.details.modal.submitRequest')}</Button>
          </>
        }
      >
        <Field label={t('customer.bookings.details.modal.reasonLabel')} required>
          <Textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={4} placeholder={t('customer.bookings.details.modal.reasonPlaceholder')} />
        </Field>
      </Modal>
    </div>
  )
}
