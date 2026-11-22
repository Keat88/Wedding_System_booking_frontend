import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { Check, ClipboardList } from 'lucide-react'
import { Badge, Card, EmptyState, ErrorState, LoadingState, ProgressBar, StatusBadge } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import customerPortalService from '../../services/customerService'
import { formatDate } from '../../utils/formatters'

const statusLabel = (t, value) => {
  const key = `status.${String(value || '').toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase())}`
  return t(key, { defaultValue: String(value || '').replace(/_/g, ' ') || t('common.emptyValue') })
}

export default function Checklist() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.customer.checklist'))
  const state = useFetch(() => customerPortalService.checklist(), 'customer-checklist')
  const [filter, setFilter] = useState('all')
  const [updating, setUpdating] = useState(null)

  const items = state.data || []
  const completed = items.filter((item) => item.completed).length
  const percentage = items.length ? Math.round((completed / items.length) * 100) : 0
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))]
  const visible = items.filter((item) => (filter === 'all' ? true : filter === 'pending' ? !item.completed : item.completed))

  const toggle = async (item) => {
    setUpdating(item.id)
    try {
      await customerPortalService.updateChecklist(item.id, { completed: !item.completed })
      state.refetch()
      toast.success(item.completed ? t('messages.success.taskMarkedPending') : t('messages.success.taskCompleted'))
    } catch (error) {
      toast.error(error.message || t('common.error.requestFailed'))
    } finally {
      setUpdating(null)
    }
  }

  if (state.loading) return <LoadingState label={t('common.loading.checklist')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl">{t('customer.checklist.heading')}</h2>
          <p className="mt-1 text-sm text-muted">{t('customer.checklist.subtitle')}</p>
        </div>
        <Badge tone="gold">{t('customer.checklist.completedBadge', { completed, total: items.length })}</Badge>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{t('customer.checklist.progressLabel')}</span>
          <span className="text-gold-dark">{t('customer.checklist.progressPercent', { percentage })}</span>
        </div>
        <ProgressBar value={percentage} className="mt-3" />
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { value: 'all', label: t('customer.checklist.filter.allTasks') },
            { value: 'pending', label: t('customer.checklist.filter.pending') },
            { value: 'done', label: t('customer.checklist.filter.completed') },
          ].map((option) => (
            <button key={option.value} type="button" onClick={() => setFilter(option.value)} className={`border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-wider transition ${filter === option.value ? 'border-gold bg-gold text-on-gold' : 'border-border text-muted hover:border-gold'}`}>
              {option.label}
            </button>
          ))}
        </div>
      </Card>

      {!visible.length ? (
        <Card><EmptyState icon={ClipboardList} title={t('customer.checklist.empty.title')} description={t('customer.checklist.empty.description')} /></Card>
      ) : (
        <div className="space-y-6">
          {(filter === 'all' ? categories : [t('customer.checklist.filteredResults')]).map((category) => {
            const group = visible.filter((item) => filter !== 'all' || item.category === category)
            if (!group.length) return null
            return (
              <Card key={category} className="overflow-hidden">
                <div className="border-b border-border bg-surface-alt/60 px-6 py-4">
                  <h3 className="text-lg">{category}</h3>
                </div>
                <div className="divide-y divide-border">
                  {group.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 px-6 py-4">
                      <button
                        type="button"
                        disabled={updating === item.id}
                        onClick={() => toggle(item)}
                        className={`flex h-6 w-6 shrink-0 items-center justify-center border transition ${item.completed ? 'border-gold bg-gold text-on-gold' : 'border-muted/50 hover:border-gold'}`}
                        aria-label={item.completed ? t('common.aria.markAsPending') : t('common.aria.markAsComplete')}
                      >
                        {item.completed && <Check size={14} />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-medium ${item.completed ? 'text-muted line-through' : 'text-fg'}`}>{item.title}</p>
                        <p className="mt-0.5 text-xs text-muted">{t('customer.checklist.due', { date: formatDate(item.dueDate) })}</p>
                      </div>
                      <StatusBadge value={item.completed ? 'COMPLETED' : 'PENDING'} label={statusLabel(t, item.completed ? 'COMPLETED' : 'PENDING')} />
                    </div>
                  ))}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
