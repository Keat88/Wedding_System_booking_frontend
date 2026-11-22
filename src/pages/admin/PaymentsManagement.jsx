import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, CreditCard } from 'lucide-react'
import {
  Button,
  DataTable,
  ErrorState,
  FilterSelect,
  LoadingState,
  Modal,
  StatCard,
  StatusBadge,
  TextRow,
} from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import bookingService from '../../services/bookingService'
import paymentService from '../../services/paymentService'
import { formatCurrency, formatDateTime } from '../../utils/formatters'

const translateStatus = (t, value) => {
  if (!value) return t('common.emptyValue')
  const key = `status.${String(value).toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())}`
  return t(key, { defaultValue: String(value).replace(/_/g, ' ') })
}

const translateMethod = (t, value) => {
  if (!value) return t('common.emptyValue')
  const key = `customer.payments.method.${String(value).toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())}`
  return t(key, { defaultValue: String(value).replace(/_/g, ' ') })
}

export default function PaymentsManagement() {
  const { t } = useTranslation()
  useDocumentTitle(t('admin.payments.documentTitle'))
  const paymentsState = useFetch(() => paymentService.list(), 'admin-payments')
  const bookingsState = useFetch(() => bookingService.list(), 'payment-bookings-admin')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState(null)

  const payments = useMemo(() => {
    const items = paymentsState.data || []
    return status ? items.filter((item) => item.status === status) : items
  }, [paymentsState.data, status])

  const bookings = bookingsState.data || []

  const verify = async (payment) => {
    setBusy(payment.id)
    try {
      await paymentService.verify(payment.id)
      toast.success(t('messages.success.paymentVerified'))
      paymentsState.refetch()
      bookingsState.refetch()
      if (selected?.id === payment.id) setSelected(null)
    } catch (error) {
      toast.error(error.message || t('common.error.generic'))
    } finally {
      setBusy(null)
    }
  }

  if (paymentsState.loading) return <LoadingState label={t('common.loading.payments')} />
  if (paymentsState.error) return <ErrorState error={paymentsState.error} onRetry={paymentsState.refetch} title={t('common.error.title')} />

  const verified = (paymentsState.data || []).filter((item) => item.status === 'VERIFIED').reduce((sum, item) => sum + item.amount, 0)
  const pending = (paymentsState.data || []).filter((item) => item.status === 'PENDING_VERIFICATION').reduce((sum, item) => sum + item.amount, 0)
  const outstanding = bookings.reduce((sum, item) => sum + Math.max(0, item.totalPrice - item.depositPaid), 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl">{t('admin.payments.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('admin.payments.subtitle')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={CreditCard} label={t('admin.payments.verifiedRevenue')} value={formatCurrency(verified)} tone="green" />
        <StatCard icon={BadgeCheck} label={t('status.awaitingVerification')} value={formatCurrency(pending)} tone="gold" />
        <StatCard icon={CreditCard} label={t('admin.finance.outstandingBalances')} value={formatCurrency(outstanding)} tone="rose" />
      </div>

      <div className="flex justify-end">
        <FilterSelect value={status} onChange={setStatus} placeholder={t('admin.common.allStatuses')} options={[
          { value: 'VERIFIED', label: t('status.verified') },
          { value: 'PENDING_VERIFICATION', label: t('status.pendingVerification') },
        ]} />
      </div>

      <DataTable
        columns={[
          { key: 'reference', header: t('admin.common.reference'), render: (row) => <span className="font-medium">{row.reference}</span> },
          { key: 'bookingId', header: t('common.booking'), render: (row) => bookings.find((item) => item.id === row.bookingId)?.reference || `#${row.bookingId}` },
          { key: 'amount', header: t('common.amount'), render: (row) => formatCurrency(row.amount) },
          { key: 'method', header: t('common.method'), render: (row) => translateMethod(t, row.method) },
          { key: 'type', header: t('common.type') },
          { key: 'submittedAt', header: t('admin.payments.submitted'), render: (row) => formatDateTime(row.submittedAt) },
          { key: 'status', header: t('admin.common.status'), render: (row) => <StatusBadge value={row.status} label={translateStatus(t, row.status)} /> },
        ]}
        data={payments}
        searchable
        searchPlaceholder={t('admin.common.searchPlaceholder')}
        emptyTitle={t('admin.payments.noPaymentRecords')}
        onRowClick={setSelected}
        actions={(row) => row.status === 'PENDING_VERIFICATION' ? (
          <Button size="sm" icon={BadgeCheck} loading={busy === row.id} onClick={() => verify(row)}>{t('admin.payments.verify')}</Button>
        ) : null}
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.reference || t('admin.payments.paymentDetails')}
        footer={selected?.status === 'PENDING_VERIFICATION' ? (
          <Button icon={BadgeCheck} loading={busy === selected.id} onClick={() => verify(selected)}>{t('admin.payments.verifyPayment')}</Button>
        ) : null}
      >
        {selected && (
          <div className="grid gap-x-8 sm:grid-cols-2">
            <TextRow label={t('common.amount')} value={formatCurrency(selected.amount)} />
            <TextRow label={t('common.type')} value={selected.type} />
            <TextRow label={t('common.method')} value={translateMethod(t, selected.method)} />
            <TextRow label={t('admin.payments.submitted')} value={formatDateTime(selected.submittedAt)} />
            <TextRow label={t('status.verified')} value={selected.verifiedAt ? formatDateTime(selected.verifiedAt) : t('common.emptyValue')} />
            <TextRow label={t('admin.common.status')} value={<StatusBadge value={selected.status} label={translateStatus(t, selected.status)} />} />
            {selected.notes && <div className="sm:col-span-2 mt-3"><TextRow label={t('common.notes')} value={selected.notes} /></div>}
          </div>
        )}
      </Modal>
    </div>
  )
}
