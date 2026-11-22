import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Inbox,
  LoaderCircle,
  Search,
  Star,
  X,
} from 'lucide-react'

export function Spinner({ className = 'h-5 w-5' }) {
  return <LoaderCircle className={`animate-spin ${className}`} aria-hidden="true" />
}

export function LoadingState({ label, className = '' }) {
  const { t } = useTranslation()
  return (
    <div className={`flex min-h-40 flex-col items-center justify-center gap-3 py-10 ${className}`}>
      <Spinner className="h-7 w-7 text-gold" />
      <span className="text-xs uppercase tracking-[0.2em] text-muted">{label ?? t('common.loading.default')}…</span>
    </div>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`skeleton rounded ${className}`} />
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-surface-alt text-gold">
        <Icon size={24} strokeWidth={1.4} />
      </span>
      <h3 className="text-xl">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry, title }) {
  const { t } = useTranslation()
  const message = error?.message || t('common.error.fallbackMessage')
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-surface-alt text-fg">
        <AlertCircle size={24} strokeWidth={1.4} />
      </span>
      <h3 className="text-xl">{title ?? t('common.error.title')}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline mt-6" onClick={onRetry}>
          {t('common.error.retry')}
        </button>
      )}
    </div>
  )
}

const buttonVariants = {
  primary: 'btn-primary',
  dark: 'btn-dark',
  outline: 'btn-outline',
  light: 'btn-light',
  rose: 'btn-rose',
}

export function Button({
  variant = 'primary',
  size = '',
  icon: Icon,
  loading = false,
  children,
  className = '',
  disabled,
  ...props
}) {
  return (
    <button
      type="button"
      className={`btn ${buttonVariants[variant]} ${size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : ''} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner className="h-4 w-4" /> : Icon ? <Icon size={15} /> : null}
      {children}
    </button>
  )
}

const statusStyles = {
  CONFIRMED: 'badge-green',
  APPROVED: 'badge-green',
  VERIFIED: 'badge-green',
  PAID: 'badge-green',
  ACTIVE: 'badge-green',
  COMPLETED: 'badge-blue',
  PENDING: 'badge-gold',
  PENDING_VERIFICATION: 'badge-gold',
  CANCELLATION_REQUESTED: 'badge-gold',
  PARTIAL: 'badge-gold',
  SCHEDULED: 'badge-blue',
  CANCELLED: 'badge-red',
  REJECTED: 'badge-red',
  INACTIVE: 'badge-gray',
  SUSPENDED: 'badge-red',
  ADMIN: 'badge-gold',
  STAFF: 'badge-blue',
  CUSTOMER: 'badge-gray',
}

const statusAliases = {
  pending_review: 'pendingReview',
  pending_verification: 'pendingVerification',
  awaiting_verification: 'awaitingVerification',
  cancellation_requested: 'cancellationRequested',
  high_demand: 'highDemand',
}

export function StatusBadge({ value, label }) {
  const { t } = useTranslation()
  const raw = String(value || '')
  const normalized = raw.toLowerCase().replace(/[\s-]+/g, '_')
  const key = statusAliases[normalized] || normalized
  const text = label || (raw ? t(`status.${key}`, { defaultValue: raw.replace(/_/g, ' ') }) : t('common.emptyValue'))
  return <span className={`badge ${statusStyles[raw.toUpperCase()] || 'badge-gray'}`}>{text}</span>
}

export function Badge({ children, tone = 'gold', className = '' }) {
  return <span className={`badge badge-${tone} ${className}`}>{children}</span>
}

export function Field({ label, error, required, hint, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="field-label">
          {label}
          {required && <span className="ml-1 text-rose">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}

export function Input({ error, className = '', ...props }) {
  return <input className={`field-input ${error ? 'field-input-error' : ''} ${className}`} {...props} />
}

export function Textarea({ error, className = '', rows = 4, ...props }) {
  return <textarea rows={rows} className={`field-input ${error ? 'field-input-error' : ''} ${className}`} {...props} />
}

export function Select({ error, className = '', children, ...props }) {
  return (
    <div className="relative">
      <select className={`field-input appearance-none pr-10 ${error ? 'field-input-error' : ''} ${className}`} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" size={15} />
    </div>
  )
}

export function Card({ children, className = '', hover = false }) {
  return <div className={`card ${hover ? 'card-hover' : ''} ${className}`}>{children}</div>
}

export function SectionHeading({ eyebrow, title, subtitle, center = false, light = false, action }) {
  return (
    <div className={`${center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${light ? '[&_h2]:text-white [&_p]:text-white/70' : ''}`}>
      {eyebrow && (
        <div className={center ? 'flex justify-center' : ''}>
          <span className="eyebrow">{eyebrow}</span>
        </div>
      )}
      <h2 className="section-title mt-4">{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function PageHeader({ eyebrow, title, subtitle, actions, backTo, onBack }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {backTo && (
          <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted hover:text-gold-dark">
            <ArrowLeft size={14} /> {backTo}
          </button>
        )}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="mt-2 text-3xl md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

const statTones = {
  gold: 'bg-surface-alt text-gold-dark',
  rose: 'bg-surface-alt text-fg',
  green: 'bg-surface-alt text-fg',
  blue: 'bg-surface-alt text-fg',
}

export function StatCard({ icon: Icon, label, value, note, tone = 'gold' }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
          <p className="mt-3 text-2xl font-semibold text-fg">{value}</p>
          {note && <p className="mt-1.5 text-xs text-muted">{note}</p>}
        </div>
        {Icon && (
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-sm ${statTones[tone] || statTones.gold}`}>
            <Icon size={20} strokeWidth={1.6} />
          </span>
        )}
      </div>
    </Card>
  )
}

export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md' }) {
  const { t } = useTranslation()
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const widths = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button type="button" aria-label={t('common.dialog.closeOverlay')} className="absolute inset-0 bg-charcoal/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative z-10 max-h-[90vh] w-full ${widths[size]} overflow-hidden rounded-sm bg-surface shadow-2xl`}>
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="text-xl">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-muted transition hover:bg-surface-alt hover:text-fg" aria-label={t('common.dialog.close')}>
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-6 py-6">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-border bg-surface-alt/50 px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel, tone = 'danger', loading }) {
  const { t } = useTranslation()
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>{t('common.dialog.cancel')}</Button>
          <Button variant={tone === 'danger' ? 'rose' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmLabel ?? t('common.dialog.confirm')}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{message}</p>
    </Modal>
  )
}

export function Pagination({ page, totalPages, onChange, total, limit }) {
  const { t } = useTranslation()
  if (totalPages <= 1) return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4">
      <p className="text-xs text-muted">
        {t('common.pagination.showing', { from: (page - 1) * limit + 1, to: Math.min(page * limit, total), total })}
      </p>
      <div className="flex items-center gap-1.5">
        <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label={t('common.pagination.previous')}>
          <ArrowLeft size={14} />
        </button>
        {Array.from({ length: totalPages }, (_, index) => index + 1).slice(Math.max(0, page - 2), Math.max(0, page - 2) + 5).map((number) => (
          <button
            type="button"
            key={number}
            onClick={() => onChange(number)}
            className={`h-8 w-8 rounded-sm text-xs font-semibold transition ${number === page ? 'bg-gold text-white' : 'text-muted hover:bg-surface-alt'}`}
          >
            {number}
          </button>
        ))}
        <button type="button" className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label={t('common.pagination.next')}>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}

export function DataTable({ columns = [], data = [], loading, rowKey = 'id', emptyTitle, emptyDescription, actions, pageSize = 10, onRowClick, searchable = false, searchPlaceholder }) {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const [term, setTerm] = useState('')

  const filtered = searchable && term
    ? data.filter((row) => Object.values(row).some((value) => typeof value === 'string' && value.toLowerCase().includes(term.toLowerCase())))
    : data
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <Card className="overflow-hidden">
      {searchable && (
        <div className="flex justify-end border-b border-border p-4">
          <SearchInput
            value={term}
            onChange={(value) => {
              setTerm(value)
              setPage(1)
            }}
            placeholder={searchPlaceholder ?? t('common.table.searchPlaceholder')}
          />
        </div>
      )}
      {loading ? (
        <LoadingState label={t('common.table.loading')} />
      ) : rows.length === 0 ? (
        <EmptyState title={emptyTitle ?? t('common.table.emptyTitle')} description={emptyDescription} />
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className={column.className}>{column.header}</th>
                ))}
                {actions && <th className="text-right">{t('common.table.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[rowKey]} onClick={() => onRowClick?.(row)} className={onRowClick ? 'cursor-pointer' : ''}>
                  {columns.map((column) => (
                    <td key={column.key} className={column.className}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                  {actions && (
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(event) => event.stopPropagation()}>
                        {actions(row)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} total={filtered.length} limit={pageSize} />
    </Card>
  )
}

export function SearchInput({ value, onChange, placeholder, className = '' }) {
  const { t } = useTranslation()
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={15} />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder ?? t('common.search.placeholder')}
        className="field-input min-w-56 pl-9"
      />
    </div>
  )
}

export function FilterSelect({ value, onChange, options, placeholder, className = '' }) {
  const { t } = useTranslation()
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} className={`field-input w-auto min-w-36 ${className}`}>
      <option value="">{placeholder ?? t('common.filter.all')}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  )
}

export function ImageWithFallback({ src, fallback, alt = '', className = '', imgClassName = '', loading = 'lazy' }) {
  const [failedSource, setFailedSource] = useState(null)
  const source = failedSource === src ? fallback : src || fallback

  return (
    <div className={`overflow-hidden bg-surface-alt ${className}`}>
      <img
        src={source}
        alt={alt}
        loading={loading}
        onError={() => setFailedSource(src)}
        className={`img-cover ${imgClassName}`}
      />
    </div>
  )
}

export function Avatar({ name = '', src, size = 36, className = '' }) {
  const { t } = useTranslation()
  const [failed, setFailed] = useState(false)
  const letters = name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-alt text-xs font-semibold text-gold-dark ${className}`}
      style={{ width: size, height: size }}
    >
      {src && !failed ? <img src={src} alt={name} onError={() => setFailed(true)} className="h-full w-full object-cover" /> : letters || t('common.avatar.fallback')}
    </span>
  )
}

export function Rating({ value = 5, size = 13 }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-gold">
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} size={size} fill={index < Math.round(value) ? 'currentColor' : 'none'} />
      ))}
    </span>
  )
}

export function ProgressBar({ value = 0, className = '' }) {
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-surface-alt ${className}`}>
      <div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function CheckIcon() {
  return <Check size={15} />
}

export function TextRow({ label, value, className = '' }) {
  const { t } = useTranslation()
  return (
    <div className={`flex items-start justify-between gap-4 border-b border-border py-2.5 last:border-0 ${className}`}>
      <span className="text-xs uppercase tracking-wider text-muted">{label}</span>
      <span className="text-right text-sm font-medium text-fg">{value ?? t('common.emptyValue')}</span>
    </div>
  )
}
