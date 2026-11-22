import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Eye, Ticket } from 'lucide-react'
import { Button, DataTable, ErrorState, FilterSelect, LoadingState } from '../../components/common/ui'
import { useAuth } from '../../context/useAuth'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import bookingService from '../../services/bookingService'
import { formatCurrency, formatDate } from '../../utils/formatters'

const statuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLATION_REQUESTED', 'CANCELLED', 'REJECTED']

const statusLabel = (t, value) => {
  const key = `status.${String(value || '').toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase())}`
  return t(key, { defaultValue: String(value || '').replace(/_/g, ' ') || t('common.emptyValue') })
}

export default function MyBookings() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.customer.bookings'))
  const { user } = useAuth()
  const navigate = useNavigate()
  const state = useFetch(() => bookingService.forCustomer(user?.id), `customer-bookings-${user?.id}`)
  const [status, setStatus] = useState('')

  const bookings = useMemo(() => {
    let result = state.data || []
    if (status) result = result.filter((item) => item.status === status)
    return [...result].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [state.data, status])

  if (state.loading) return <LoadingState label={t('common.loading.bookings')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl">{t('customer.bookings.heading')}</h2>
          <p className="mt-1 text-sm text-muted">{t('customer.bookings.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterSelect
            value={status}
            onChange={setStatus}
            placeholder={t('customer.bookings.filter.allStatuses')}
            options={statuses.map((value) => ({ value, label: statusLabel(t, value) }))}
          />
        </div>
      </div>

      <DataTable
        columns={[
          { key: 'reference', header: t('common.table.reference'), render: (row) => <span className="font-medium text-fg">{row.reference}</span> },
          { key: 'packageName', header: t('customer.bookings.table.package'), render: (row) => <><span className="block text-sm text-fg">{row.packageName}</span><span className="text-xs text-muted">{row.venueName}</span></> },
          { key: 'date', header: t('customer.bookings.table.weddingDate'), render: (row) => formatDate(row.date) },
          { key: 'guestCount', header: t('customer.bookings.table.guests') },
          { key: 'totalPrice', header: t('customer.bookings.table.total'), render: (row) => <span className="font-medium">{formatCurrency(row.totalPrice)}</span> },
          { key: 'status', header: t('common.table.status'), render: (row) => <StatusPill status={row.status} /> },
        ]}
        data={bookings}
        searchable
        emptyTitle={t('customer.bookings.empty.title')}
        emptyDescription={t('customer.bookings.empty.description')}
        onRowClick={(row) => navigate(`/customer/bookings/${row.id}`)}
        actions={(row) => <Button variant="outline" size="sm" icon={Eye} onClick={() => navigate(`/customer/bookings/${row.id}`)}>{t('common.actions.view')}</Button>}
      />

      {!bookings.length && (
        <div className="flex justify-center"><Button onClick={() => navigate('/booking')} icon={Ticket}>{t('customer.bookings.startBooking')}</Button></div>
      )}
    </div>
  )
}

function StatusPill({ status }) {
  const { t } = useTranslation()
  const tones = {
    CONFIRMED: 'badge-green',
    PENDING: 'badge-gold',
    COMPLETED: 'badge-blue',
    CANCELLATION_REQUESTED: 'badge-gold',
    CANCELLED: 'badge-red',
    REJECTED: 'badge-red',
  }
  return <span className={`badge ${tones[status] || 'badge-gray'}`}>{statusLabel(t, status)}</span>
}
