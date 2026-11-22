import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { CreditCard, Plus, Receipt } from 'lucide-react'
import {
  Button,
  DataTable,
  ErrorState,
  Field,
  Input,
  LoadingState,
  Modal,
  Select,
  StatCard,
  StatusBadge,
  Textarea,
} from '../../components/common/ui'
import { useAuth } from '../../context/useAuth'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import bookingService from '../../services/bookingService'
import paymentService from '../../services/paymentService'
import { formatCurrency, formatDateTime } from '../../utils/formatters'
import { positiveNumber, required } from '../../utils/validators'

const statusLabel = (t, value) => {
  const key = `status.${String(value || '').toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase())}`
  return t(key, { defaultValue: String(value || '').replace(/_/g, ' ') || t('common.emptyValue') })
}

const paymentMethodLabel = (t, value) => {
  const key = `customer.payments.method.${String(value || '').toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase())}`
  return t(key, { defaultValue: String(value || '').replace(/_/g, ' ') || t('common.emptyValue') })
}

export default function PaymentHistory() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.customer.payments'))
  const { user } = useAuth()
  const paymentsState = useFetch(() => paymentService.forCustomer(), `customer-payments-${user?.id}`)
  const bookingsState = useFetch(() => bookingService.forCustomer(user?.id), `payment-bookings-${user?.id}`)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ bookingId: '', amount: '', method: 'BANK_TRANSFER', reference: '', notes: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const payments = paymentsState.data || []
  const bookings = bookingsState.data || []
  const paid = payments.filter((item) => item.status === 'VERIFIED').reduce((sum, item) => sum + item.amount, 0)
  const pending = payments.filter((item) => item.status === 'PENDING_VERIFICATION').reduce((sum, item) => sum + item.amount, 0)
  const outstanding = bookings.reduce((sum, item) => sum + Math.max(0, (item.totalPrice || 0) - (item.depositPaid || 0)), 0)

  const submit = async () => {
    const nextErrors = {
      bookingId: required(t('validation.labels.booking'))(form.bookingId),
      amount: positiveNumber(t('validation.labels.amount'))(form.amount),
      reference: required(t('validation.labels.paymentReference'))(form.reference),
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).filter(Boolean).length) return
    setSubmitting(true)
    try {
      await paymentService.submit({ ...form, amount: Number(form.amount) })
      toast.success(t('messages.success.paymentSubmitted'))
      setOpen(false)
      setForm({ bookingId: '', amount: '', method: 'BANK_TRANSFER', reference: '', notes: '' })
      paymentsState.refetch()
    } catch (error) {
      toast.error(error.message || t('common.error.requestFailed'))
    } finally {
      setSubmitting(false)
    }
  }

  if (paymentsState.loading) return <LoadingState label={t('common.loading.payments')} />
  if (paymentsState.error) return <ErrorState error={paymentsState.error} onRetry={paymentsState.refetch} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl">{t('customer.payments.heading')}</h2>
          <p className="mt-1 text-sm text-muted">{t('customer.payments.subtitle')}</p>
        </div>
        <Button onClick={() => setOpen(true)} icon={Plus}>{t('customer.payments.submitPayment')}</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={CreditCard} label={t('customer.payments.stats.verified')} value={formatCurrency(paid)} tone="green" />
        <StatCard icon={Receipt} label={t('customer.payments.stats.awaitingVerification')} value={formatCurrency(pending)} tone="gold" />
        <StatCard icon={CreditCard} label={t('customer.payments.stats.outstandingBalance')} value={formatCurrency(outstanding)} tone="rose" />
      </div>

      <DataTable
        columns={[
          { key: 'reference', header: t('common.table.reference'), render: (row) => <span className="font-medium">{row.reference}</span> },
          { key: 'bookingId', header: t('customer.payments.table.booking'), render: (row) => bookings.find((item) => item.id === row.bookingId)?.reference || t('customer.payments.table.bookingFallback', { id: row.bookingId }) },
          { key: 'amount', header: t('customer.payments.table.amount'), render: (row) => formatCurrency(row.amount) },
          { key: 'method', header: t('customer.payments.table.method'), render: (row) => paymentMethodLabel(t, row.method) },
          { key: 'type', header: t('customer.payments.table.type'), render: (row) => statusLabel(t, row.type) },
          { key: 'submittedAt', header: t('customer.payments.table.submitted'), render: (row) => formatDateTime(row.submittedAt) },
          { key: 'status', header: t('common.table.status'), render: (row) => <StatusBadge value={row.status} label={statusLabel(t, row.status)} /> },
        ]}
        data={payments}
        searchable
        emptyTitle={t('customer.payments.empty.title')}
        emptyDescription={t('customer.payments.empty.description')}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t('customer.payments.submitPayment')}
        subtitle={t('customer.payments.modal.subtitle')}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>{t('common.actions.cancel')}</Button>
            <Button onClick={submit} loading={submitting}>{t('customer.payments.modal.submit')}</Button>
          </>
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('common.booking')} required error={errors.bookingId} className="sm:col-span-2">
            <Select value={form.bookingId} onChange={(event) => setForm({ ...form, bookingId: event.target.value })} error={errors.bookingId}>
              <option value="">{t('customer.payments.form.selectBooking')}</option>
              {bookings.map((booking) => <option key={booking.id} value={booking.id}>{t('customer.payments.form.bookingOption', { reference: booking.reference, package: booking.packageName })}</option>)}
            </Select>
          </Field>
          <Field label={t('customer.payments.form.amountLkr')} required error={errors.amount}>
            <Input type="number" min="1" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} error={errors.amount} placeholder={t('customer.payments.form.amountPlaceholder')} />
          </Field>
          <Field label={t('customer.payments.form.paymentMethod')}>
            <Select value={form.method} onChange={(event) => setForm({ ...form, method: event.target.value })}>
              <option value="BANK_TRANSFER">{t('customer.payments.method.bankTransfer')}</option>
              <option value="CARD">{t('customer.payments.method.card')}</option>
              <option value="CASH">{t('customer.payments.method.cash')}</option>
            </Select>
          </Field>
          <Field label={t('customer.payments.form.paymentReference')} required error={errors.reference} className="sm:col-span-2">
            <Input value={form.reference} onChange={(event) => setForm({ ...form, reference: event.target.value })} error={errors.reference} placeholder={t('customer.payments.form.referencePlaceholder')} />
          </Field>
          <Field label={t('customer.payments.form.notes')} className="sm:col-span-2">
            <Textarea rows={3} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder={t('customer.payments.form.notesPlaceholder')} />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
