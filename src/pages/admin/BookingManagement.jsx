import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Eye, XCircle } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  DataTable,
  ErrorState,
  Field,
  FilterSelect,
  LoadingState,
  Modal,
  Select,
  StatusBadge,
  Textarea,
  TextRow,
} from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import bookingService from '../../services/bookingService'
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters'

const statuses = ['PENDING', 'CONFIRMED', 'REJECTED', 'COMPLETED', 'CANCELLATION_REQUESTED', 'CANCELLED']

const translateStatus = (t, value) => {
  if (!value) return t('common.emptyValue')
  const key = `status.${String(value).toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())}`
  return t(key, { defaultValue: String(value).replace(/_/g, ' ') })
}

export default function BookingManagement() {
  const { t } = useTranslation()
  useDocumentTitle(t('admin.bookings.documentTitle'))
  const state = useFetch(() => bookingService.list(), 'admin-bookings')
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState(searchParams.get('status') || '')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [selected, setSelected] = useState(null)
  const [action, setAction] = useState(null)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  const bookings = useMemo(() => {
    let result = state.data || []
    if (status) result = result.filter((item) => item.status === status)
    if (from) result = result.filter((item) => item.date >= from)
    if (to) result = result.filter((item) => item.date <= to)
    return [...result].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [state.data, status, from, to])

  const updateStatus = async () => {
    if (!action || !selected) return
    if ((action === 'REJECTED' || action === 'CANCELLED') && !reason.trim()) {
      toast.error(t('messages.reasonRequired'))
      return
    }
    setBusy(true)
    try {
      await bookingService.updateStatus(selected.id, action, reason)
      toast.success(t('messages.success.bookingMarkedAs', { status: translateStatus(t, action) }))
      setAction(null)
      setReason('')
      setSelected(null)
      state.refetch()
    } catch (error) {
      toast.error(error.message || t('common.error.generic'))
    } finally {
      setBusy(false)
    }
  }

  if (state.loading) return <LoadingState label={t('common.loading.bookings')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} title={t('common.error.title')} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl">{t('admin.bookings.title')}</h2>
          <p className="mt-1 text-sm text-muted">{t('admin.bookings.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterSelect value={status} onChange={setStatus} placeholder={t('admin.common.allStatuses')} options={statuses.map((value) => ({ value, label: translateStatus(t, value) }))} />
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="field-input w-40" aria-label={t('common.aria.fromDate')} />
          <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="field-input w-40" aria-label={t('common.aria.toDate')} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: t('admin.bookings.allBookings'), value: state.data?.length || 0 },
          { label: t('status.pending'), value: state.data?.filter((item) => item.status === 'PENDING').length || 0 },
          { label: t('status.confirmed'), value: state.data?.filter((item) => item.status === 'CONFIRMED').length || 0 },
          { label: t('admin.bookings.totalValue'), value: formatCurrency(state.data?.reduce((sum, item) => sum + item.totalPrice, 0)) },
        ].map((item) => (
          <Card key={item.label} className="p-4">
            <p className="text-xs uppercase tracking-wider text-muted">{item.label}</p>
            <p className="mt-2 text-xl font-semibold">{item.value}</p>
          </Card>
        ))}
      </div>

      <DataTable
        columns={[
          { key: 'reference', header: t('admin.common.reference'), render: (row) => <span className="font-medium text-fg">{row.reference}</span> },
          { key: 'customerName', header: t('admin.common.customer'), render: (row) => <><span className="block">{row.customerName}</span><span className="text-xs text-muted">{row.email}</span></> },
          { key: 'packageName', header: t('admin.common.package'), render: (row) => <><span className="block">{row.packageName}</span><span className="text-xs text-muted">{row.venueName}</span></> },
          { key: 'date', header: t('admin.common.date'), render: (row) => `${formatDate(row.date)} · ${formatTime(row.time)}` },
          { key: 'totalPrice', header: t('admin.common.value'), render: (row) => formatCurrency(row.totalPrice) },
          { key: 'status', header: t('admin.common.status'), render: (row) => <StatusBadge value={row.status} label={translateStatus(t, row.status)} /> },
        ]}
        data={bookings}
        searchable
        searchPlaceholder={t('admin.common.searchPlaceholder')}
        emptyTitle={t('admin.bookings.noBookingsFound')}
        onRowClick={setSelected}
        actions={(row) => (
          <>
            <Button variant="outline" size="sm" icon={Eye} onClick={() => setSelected(row)}>{t('common.actions.view')}</Button>
            {row.status === 'PENDING' && (
              <>
                <Button size="sm" icon={CheckCircle2} onClick={() => { setSelected(row); setAction('CONFIRMED'); updateStatusDirect(row, 'CONFIRMED', '') }}>{t('common.actions.confirm')}</Button>
                <Button variant="outline" size="sm" icon={XCircle} className="hover:border-rose hover:text-rose" onClick={() => { setSelected(row); setAction('REJECTED') }}>{t('common.actions.reject')}</Button>
              </>
            )}
          </>
        )}
      />

      <Modal
        open={Boolean(selected) && !action}
        onClose={() => setSelected(null)}
        title={selected?.reference || t('admin.bookings.bookingDetails')}
        subtitle={selected ? `${selected.packageName} · ${formatDate(selected.date)}` : ''}
        footer={
          selected && ['PENDING', 'CONFIRMED'].includes(selected.status) ? (
            <>
              <Button variant="outline" onClick={() => setAction('REJECTED')} icon={XCircle}>{t('common.actions.reject')}</Button>
              {selected.status === 'PENDING' && <Button onClick={() => setAction('CONFIRMED')} icon={CheckCircle2}>{t('common.actions.confirm')}</Button>}
              <Button variant="rose" onClick={() => setAction('CANCELLED')}>{t('common.actions.cancelBooking')}</Button>
            </>
          ) : null
        }
      >
        {selected && (
          <div className="grid gap-x-8 sm:grid-cols-2">
            <TextRow label={t('admin.common.customer')} value={selected.customerName} />
            <TextRow label={t('admin.common.email')} value={selected.email} />
            <TextRow label={t('admin.common.phone')} value={selected.phone} />
            <TextRow label={t('admin.common.reference')} value={selected.reference} />
            <TextRow label={t('admin.common.package')} value={selected.packageName} />
            <TextRow label={t('admin.common.venue')} value={selected.venueName} />
            <TextRow label={t('admin.common.date')} value={formatDate(selected.date)} />
            <TextRow label={t('admin.common.time')} value={formatTime(selected.time)} />
            <TextRow label={t('admin.bookings.bride')} value={selected.brideName} />
            <TextRow label={t('admin.bookings.groom')} value={selected.groomName} />
            <TextRow label={t('admin.bookings.guests')} value={selected.guestCount} />
            <TextRow label={t('common.total')} value={formatCurrency(selected.totalPrice)} />
            <TextRow label={t('admin.bookings.depositPaid')} value={formatCurrency(selected.depositPaid)} />
            <TextRow label={t('admin.common.status')} value={<StatusBadge value={selected.status} label={translateStatus(t, selected.status)} />} />
            {selected.notes && <div className="sm:col-span-2 mt-3"><Badge tone="gold">{t('common.notes')}</Badge><p className="mt-2 text-sm text-muted">{selected.notes}</p></div>}
            {selected.services?.length > 0 && <div className="sm:col-span-2 mt-3"><Badge tone="gold">{t('admin.bookings.services')}</Badge><p className="mt-2 text-sm text-muted">{selected.services.join(', ')}</p></div>}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(action)}
        onClose={() => { setAction(null); setReason('') }}
        title={t('admin.bookings.actionTitle', { action: translateStatus(t, action) })}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setAction(null)}>{t('common.actions.close')}</Button>
            {action === 'CONFIRMED' ? <Button onClick={updateStatus} loading={busy}>{t('common.actions.confirmBooking')}</Button> : <Button variant="rose" onClick={updateStatus} loading={busy}>{t('common.actions.submit')}</Button>}
          </>
        }
      >
        <p className="text-sm text-muted">
          {action === 'CONFIRMED' ? t('admin.bookings.confirmNotice') : t('admin.bookings.reasonNotice')}
        </p>
        {action !== 'CONFIRMED' && (
          <div className="mt-5">
            <Field label={t('admin.bookings.reason')} required>
              <Textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder={t('admin.bookings.reasonPlaceholder')} />
            </Field>
          </div>
        )}
        {selected && (
          <div className="mt-5">
            <Field label={t('common.actions.updateStatusTo')}>
              <Select value={action || ''} onChange={(event) => setAction(event.target.value)}>
                {statuses.map((value) => <option key={value} value={value}>{translateStatus(t, value)}</option>)}
              </Select>
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )

  async function updateStatusDirect(row, nextStatus, note) {
    setBusy(true)
    try {
      await bookingService.updateStatus(row.id, nextStatus, note)
      toast.success(t('messages.success.bookingConfirmed'))
      state.refetch()
    } catch (error) {
      toast.error(error.message || t('common.error.generic'))
    } finally {
      setBusy(false)
      setAction(null)
      setSelected(null)
    }
  }
}
