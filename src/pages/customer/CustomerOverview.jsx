import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Heart,
  Ticket,
} from 'lucide-react'
import { Badge, EmptyState, ErrorState, LoadingState, ProgressBar, StatCard, StatusBadge } from '../../components/common/ui'
import { useAuth } from '../../context/useAuth'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import dashboardService from '../../services/dashboardService'
import { FALLBACK_IMAGES } from '../../utils/imageFallbacks'
import { daysUntil, formatCurrency, formatDate } from '../../utils/formatters'

const statusLabel = (t, value) => {
  const key = `status.${String(value || '').toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase())}`
  return t(key, { defaultValue: String(value || '').replace(/_/g, ' ') || t('common.emptyValue') })
}

export default function CustomerOverview() {
  const { t } = useTranslation()
  useDocumentTitle(t('customer.overview.documentTitle'))
  const { user } = useAuth()
  const state = useFetch(() => dashboardService.customer(), 'customer-dashboard')
  const data = state.data

  if (state.loading) return <LoadingState label={t('common.loading.dashboard')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} />

  const upcoming = data?.upcomingWedding
  const countdown = daysUntil(upcoming?.date)
  const progress = data?.preparationProgress

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="eyebrow">{t('customer.overview.welcome')}</span>
          <h1 className="mt-2 text-3xl md:text-4xl">{t('customer.overview.greeting', { firstName: user?.name?.split(' ')[0] || '' })}</h1>
          <p className="mt-1 text-sm text-muted">{t('customer.overview.subtitle')}</p>
        </div>
        <Link to="/booking" className="btn btn-primary">{t('customer.overview.planAnotherWedding')} <ArrowRight size={15} /></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Ticket} label={t('customer.overview.stats.totalBookings')} value={data?.totalBookings || 0} tone="gold" />
        <StatCard icon={Heart} label={t('customer.overview.stats.activeBookings')} value={data?.activeBookings || 0} tone="rose" />
        <StatCard icon={CreditCard} label={t('customer.overview.stats.paidToDate')} value={formatCurrency(data?.paymentSummary?.paid)} tone="green" />
        <StatCard
          icon={ClipboardList}
          label={t('customer.overview.stats.checklistDone')}
          value={`${progress?.percentage || 0}%`}
          note={t('customer.overview.stats.checklistNote', { completed: progress?.completed || 0, total: progress?.total || 0 })}
          tone="blue"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card overflow-hidden">
          <div className="border-b border-border px-6 py-5">
            <h2 className="text-xl">{t('customer.overview.upcoming.title')}</h2>
          </div>
          {upcoming ? (
            <div className="grid sm:grid-cols-[190px_1fr]">
              <div className="relative min-h-[180px] bg-charcoal">
                <img src={FALLBACK_IMAGES.hero} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-75" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                  <p className="font-display text-5xl">{countdown ?? t('customer.overview.upcoming.countdownUnavailable')}</p>
                  <p className="text-[0.6rem] uppercase tracking-[0.2em] text-white/70">{t('customer.overview.upcoming.countdownLabel')}</p>
                </div>
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[0.62rem] uppercase tracking-[0.16em] text-gold-dark">{t('customer.overview.upcoming.meta', { reference: upcoming.reference, package: upcoming.packageName })}</p>
                    <h3 className="mt-1 text-2xl">{t('customer.overview.upcoming.couple', { bride: upcoming.brideName, groom: upcoming.groomName })}</h3>
                  </div>
                  <StatusBadge value={upcoming.status} label={statusLabel(t, upcoming.status)} />
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {[
                    { icon: CalendarDays, label: t('customer.overview.upcoming.date'), value: formatDate(upcoming.date) },
                    { icon: CreditCard, label: t('customer.overview.upcoming.balance'), value: formatCurrency(upcoming.totalPrice - upcoming.depositPaid) },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center gap-3">
                      <Icon size={17} className="text-gold-dark" strokeWidth={1.5} />
                      <div><p className="text-[0.6rem] uppercase tracking-wider text-muted">{label}</p><p className="text-sm font-medium text-fg">{value}</p></div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link to={`/customer/bookings/${upcoming.id}`} className="btn btn-primary btn-sm">{t('customer.overview.actions.viewBooking')}</Link>
                  <Link to="/customer/schedule" className="btn btn-outline btn-sm">{t('customer.overview.actions.viewSchedule')}</Link>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title={t('customer.overview.upcoming.empty.title')}
              description={t('customer.overview.upcoming.empty.description')}
              action={<Link to="/booking" className="btn btn-outline btn-sm">{t('customer.overview.upcoming.empty.action')}</Link>}
            />
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-xl">{t('customer.overview.payment.title')}</h2>
            <div className="mt-5 space-y-4">
              {[
                { label: t('customer.overview.payment.totalBooked'), value: data?.paymentSummary?.total },
                { label: t('customer.overview.payment.paid'), value: data?.paymentSummary?.paid },
                { label: t('customer.overview.payment.outstanding'), value: data?.paymentSummary?.outstanding },
              ].map((item) => (
                <div key={item.label} className="flex justify-between text-sm">
                  <span className="text-muted">{item.label}</span>
                  <strong>{formatCurrency(item.value)}</strong>
                </div>
              ))}
            </div>
            <ProgressBar value={data?.paymentSummary?.total ? (data.paymentSummary.paid / data.paymentSummary.total) * 100 : 0} className="mt-5" />
            <Link to="/customer/payments" className="link-underline mt-5 inline-flex">{t('customer.overview.payment.view')} <ArrowRight size={13} /></Link>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">{t('customer.overview.preparation.title')}</h2>
              <Badge tone="gold">{t('customer.overview.preparation.badge', { percentage: progress?.percentage || 0 })}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted">{t('customer.overview.preparation.subtitle')}</p>
            <ProgressBar value={progress?.percentage || 0} className="mt-5" />
            <Link to="/customer/checklist" className="link-underline mt-5 inline-flex">{t('customer.overview.preparation.openChecklist')} <ArrowRight size={13} /></Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-6 py-5">
            <h2 className="text-xl">{t('customer.overview.recentBookings.title')}</h2>
            <Link to="/customer/bookings" className="link-underline">{t('common.viewAll')} <ArrowRight size={13} /></Link>
          </div>
          {data?.recentBookings?.length ? (
            <div className="divide-y divide-border">
              {data.recentBookings.map((booking) => (
                <Link key={booking.id} to={`/customer/bookings/${booking.id}`} className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-surface-alt/60">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-fg">{booking.packageName}</p>
                    <p className="text-xs text-muted">{t('customer.overview.recentBookings.meta', { reference: booking.reference, date: formatDate(booking.date) })}</p>
                  </div>
                  <StatusBadge value={booking.status} label={statusLabel(t, booking.status)} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState icon={Ticket} title={t('customer.overview.recentBookings.empty.title')} />
          )}
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-6 py-5">
            <h2 className="text-xl">{t('customer.overview.recentNotifications.title')}</h2>
            <Link to="/customer/notifications" className="link-underline">{t('common.viewAll')} <ArrowRight size={13} /></Link>
          </div>
          {data?.recentNotifications?.length ? (
            <div className="divide-y divide-border">
              {data.recentNotifications.map((item) => (
                <div key={item.id} className="flex gap-3 px-6 py-4">
                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${item.read ? 'bg-surface-alt text-muted' : 'bg-gold-light/30 text-gold-dark dark:bg-gold/15'}`}>
                    {item.read ? <CheckCircle2 size={15} /> : <Bell size={15} />}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-fg">{item.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{item.message}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Bell} title={t('customer.notifications.empty.title')} />
          )}
        </div>
      </div>
    </div>
  )
}
