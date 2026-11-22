import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { Bell, CheckCheck, MailOpen } from 'lucide-react'
import { Button, Card, EmptyState, ErrorState, LoadingState } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import customerPortalService from '../../services/customerService'
import { formatDateTime } from '../../utils/formatters'

const tones = {
  SUCCESS: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  PAYMENT: 'bg-gold-light/30 text-gold-dark dark:bg-gold/15 dark:text-gold',
  REMINDER: 'bg-rose-light text-rose-dark dark:bg-rose/15 dark:text-rose',
  INFO: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
}

const statusLabel = (t, value) => {
  const key = `status.${String(value || '').toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase())}`
  return t(key, { defaultValue: String(value || '').replace(/_/g, ' ') || t('common.emptyValue') })
}

export default function Notifications() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.customer.notifications'))
  const state = useFetch(() => customerPortalService.notifications(), 'customer-notifications')
  const [filter, setFilter] = useState('all')
  const [busy, setBusy] = useState(null)
  const items = state.data || []
  const visible = items.filter((item) => (filter === 'unread' ? !item.read : filter === 'read' ? item.read : true))

  const markRead = async (item) => {
    setBusy(item.id)
    try {
      await customerPortalService.markRead(item.id)
      state.refetch()
    } catch (error) {
      toast.error(error.message || t('common.error.requestFailed'))
    } finally {
      setBusy(null)
    }
  }

  const markAll = async () => {
    try {
      await Promise.all(items.filter((item) => !item.read).map((item) => customerPortalService.markRead(item.id)))
      state.refetch()
      toast.success(t('messages.success.allNotificationsRead'))
    } catch (error) {
      toast.error(error.message || t('common.error.requestFailed'))
    }
  }

  if (state.loading) return <LoadingState label={t('common.loading.notifications')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl">{t('customer.notifications.heading')}</h2>
          <p className="mt-1 text-sm text-muted">{t('customer.notifications.subtitle')}</p>
        </div>
        {items.some((item) => !item.read) && <Button variant="outline" size="sm" icon={CheckCheck} onClick={markAll}>{t('customer.notifications.markAllRead')}</Button>}
      </div>

      <div className="flex gap-2">
        {[
          { value: 'all', label: t('customer.notifications.filter.all') },
          { value: 'unread', label: t('customer.notifications.filter.unread', { count: items.filter((item) => !item.read).length }) },
          { value: 'read', label: t('customer.notifications.filter.read') },
        ].map((option) => (
          <button key={option.value} type="button" onClick={() => setFilter(option.value)} className={`border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-wider transition ${filter === option.value ? 'border-gold bg-gold text-on-gold' : 'border-border text-muted hover:border-gold'}`}>
            {option.label}
          </button>
        ))}
      </div>

      {!visible.length ? (
        <Card><EmptyState icon={Bell} title={t('customer.notifications.empty.title')} description={t('customer.notifications.empty.description')} /></Card>
      ) : (
        <Card className="divide-y divide-border">
          {visible.map((item) => (
            <div key={item.id} className={`flex items-start gap-4 p-5 ${item.read ? '' : 'bg-surface-alt/60'}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tones[item.type] || tones.INFO}`}>
                <Bell size={17} strokeWidth={1.6} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-fg">{item.title}</p>
                  <span className="badge badge-gray">{statusLabel(t, item.type)}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{item.message}</p>
                <p className="mt-2 text-xs text-muted">{formatDateTime(item.createdAt)}</p>
              </div>
              {!item.read && (
                <button type="button" disabled={busy === item.id} onClick={() => markRead(item)} className="flex items-center gap-1.5 text-xs font-semibold text-gold-dark hover:underline" aria-label={t('common.aria.markAsRead')}>
                  <MailOpen size={15} /> <span className="hidden sm:inline">{t('customer.notifications.markRead')}</span>
                </button>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
