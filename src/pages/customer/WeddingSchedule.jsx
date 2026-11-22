import { useTranslation } from 'react-i18next'
import { CalendarDays, Clock, MapPin, Sparkles } from 'lucide-react'
import { Card, EmptyState, ErrorState, LoadingState, StatusBadge } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import { scheduleService } from '../../services/catalogService'
import { formatDate, formatTime } from '../../utils/formatters'

const statusLabel = (t, value) => {
  const key = `status.${String(value || '').toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase())}`
  return t(key, { defaultValue: String(value || '').replace(/_/g, ' ') || t('common.emptyValue') })
}

export default function WeddingSchedule() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.customer.schedule'))
  const state = useFetch(() => scheduleService.list(), 'customer-schedule')
  const events = [...(state.data || [])].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = events.filter((item) => item.date >= today)
  const past = events.filter((item) => item.date < today)

  if (state.loading) return <LoadingState label={t('common.loading.schedule')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl">{t('customer.schedule.heading')}</h2>
        <p className="mt-1 text-sm text-muted">{t('customer.schedule.subtitle')}</p>
      </div>

      {!events.length && <Card><EmptyState icon={Sparkles} title={t('customer.schedule.empty.title')} description={t('customer.schedule.empty.description')} /></Card>}

      {upcoming.length > 0 && (
        <section>
          <h3 className="mb-4 text-lg">{t('customer.schedule.upcoming')}</h3>
          <div className="space-y-4">
            {upcoming.map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h3 className="mb-4 text-lg">{t('customer.schedule.pastEvents')}</h3>
          <div className="space-y-4 opacity-70">
            {past.map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        </section>
      )}
    </div>
  )
}

function EventCard({ event }) {
  const { t, i18n } = useTranslation()
  const monthLocale = i18n.language === 'km' ? 'km-KH' : 'en-GB'

  return (
    <Card className="flex flex-wrap items-start gap-5 p-5 sm:flex-row sm:items-center">
      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center bg-surface-alt text-gold-dark">
        <span className="font-display text-2xl leading-none">{new Date(event.date).getDate()}</span>
        <span className="mt-1 text-[0.58rem] uppercase tracking-widest">{new Date(event.date).toLocaleDateString(monthLocale, { month: 'short' })}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3">
          <h4 className="text-lg">{event.title}</h4>
          <StatusBadge value={event.status || 'SCHEDULED'} label={statusLabel(t, event.status || 'SCHEDULED')} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1.5"><Clock size={13} /> {formatTime(event.time)}</span>
          {event.location && <span className="flex items-center gap-1.5"><MapPin size={13} /> {event.location}</span>}
          <span className="flex items-center gap-1.5"><CalendarDays size={13} /> {formatDate(event.date)}</span>
        </div>
        {event.notes && <p className="mt-3 text-sm text-muted">{event.notes}</p>}
      </div>
    </Card>
  )
}
