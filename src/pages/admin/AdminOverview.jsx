import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CreditCard,
  Heart,
  Ticket,
  Users,
} from 'lucide-react'
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  StatCard,
  StatusBadge,
} from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import dashboardService from '../../services/dashboardService'
import { formatCurrency, formatDate } from '../../utils/formatters'

const chartColors = ['#c5a46d', '#d9a6a0', 'var(--gold-dark)', '#e3d2af', 'var(--muted)']

const translateStatus = (t, value) => {
  if (!value) return t('common.emptyValue')
  const key = `status.${String(value).toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())}`
  return t(key, { defaultValue: String(value).replace(/_/g, ' ') })
}

export default function AdminOverview() {
  const { t } = useTranslation()
  useDocumentTitle(t('admin.overview.documentTitle'))
  const state = useFetch(() => dashboardService.admin(), 'admin-dashboard')
  const data = state.data

  const tooltipStyle = {
    border: '1px solid var(--border)',
    borderRadius: '3px',
    fontSize: '12px',
    background: 'var(--surface)',
    color: 'var(--fg)',
    boxShadow: '0 12px 30px -18px rgba(41,39,36,0.3)',
  }

  if (state.loading) return <LoadingState label={t('common.loading.analytics')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} title={t('common.error.title')} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">{t('admin.overview.eyebrow')}</span>
          <h2 className="mt-2 text-2xl md:text-3xl">{t('admin.overview.greeting')}</h2>
          <p className="mt-1 text-sm text-muted">{t('admin.overview.subtitle')}</p>
        </div>
        <Link to="/admin/reports" className="btn btn-outline">{t('admin.overview.viewFullReports')} <ArrowRight size={15} /></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={CreditCard} label={t('admin.overview.totalRevenue')} value={formatCurrency(data?.totalRevenue)} tone="gold" />
        <StatCard icon={Ticket} label={t('admin.overview.totalBookings')} value={data?.totalBookings || 0} tone="blue" />
        <StatCard icon={CalendarDays} label={t('admin.overview.pendingBookings')} value={data?.pendingBookings || 0} tone="rose" />
        <StatCard icon={Heart} label={t('admin.overview.confirmedWeddings')} value={data?.confirmedWeddings || 0} tone="green" />
        <StatCard icon={Users} label={t('admin.overview.totalCustomers')} value={data?.totalCustomers || 0} tone="gold" />
        <StatCard icon={CalendarCheck} label={t('admin.overview.upcomingWeddings')} value={data?.upcomingWeddings || 0} tone="blue" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl">{t('admin.overview.revenueOverview')}</h3>
              <p className="mt-1 text-xs text-muted">{t('admin.overview.revenueSubtitle')}</p>
            </div>
            <span className="badge badge-green">{t('admin.overview.thisYear')}</span>
          </div>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.revenueSeries || []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c5a46d" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#c5a46d" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(value) => `${Math.round(value / 1000)}${t('common.thousandsAbbreviation')}`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatCurrency(value)} />
                <Area type="monotone" dataKey="revenue" stroke="#c5a46d" strokeWidth={2} fill="url(#revenueGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl">{t('admin.common.popularPackages')}</h3>
          <p className="mt-1 text-xs text-muted">{t('admin.overview.popularPackagesSubtitle')}</p>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.popularPackages || []} dataKey="bookings" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={4}>
                  {(data?.popularPackages || []).map((entry, index) => <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {(data?.popularPackages || []).map((entry, index) => (
              <div key={entry.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-muted"><span className="h-2 w-2 rounded-full" style={{ background: chartColors[index % chartColors.length] }} />{entry.name}</span>
                <span className="font-medium">{entry.bookings}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-xl">{t('admin.overview.bookingActivity')}</h3>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.bookingSeries || []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="bookings" name={t('admin.reports.chartBookings')} fill="#c5a46d" radius={[2, 2, 0, 0]} />
                <Bar dataKey="confirmed" name={t('admin.reports.chartConfirmed')} fill="#d9a6a0" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl">{t('admin.overview.paymentSummary')}</h3>
          <div className="mt-5 space-y-4">
            {[
              { label: t('status.verified'), value: data?.paymentSummary?.verified, tone: 'text-gold-dark' },
              { label: t('status.awaitingVerification'), value: data?.paymentSummary?.pendingVerification, tone: 'text-fg' },
              { label: t('admin.finance.outstandingBalances'), value: data?.paymentSummary?.outstanding, tone: 'text-rose' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                <span className="text-sm text-muted">{item.label}</span>
                <strong className={item.tone}>{formatCurrency(item.value)}</strong>
              </div>
            ))}
          </div>
          <Link to="/admin/payments" className="btn btn-outline mt-6">{t('admin.overview.managePayments')} <ArrowRight size={15} /></Link>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <h3 className="text-xl">{t('admin.overview.recentBookings')}</h3>
          <Link to="/admin/bookings" className="link-underline">{t('common.actions.viewAll')} <ArrowRight size={13} /></Link>
        </div>
        {data?.recentBookings?.length ? (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>{t('admin.common.reference')}</th><th>{t('admin.common.customer')}</th><th>{t('admin.common.package')}</th><th>{t('admin.common.date')}</th><th>{t('admin.common.value')}</th><th>{t('admin.common.status')}</th></tr></thead>
              <tbody>
                {data.recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="font-medium">{booking.reference}</td>
                    <td>{booking.customerName}</td>
                    <td>{booking.packageName}</td>
                    <td>{formatDate(booking.date)}</td>
                    <td>{formatCurrency(booking.totalPrice)}</td>
                    <td><StatusBadge value={booking.status} label={translateStatus(t, booking.status)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title={t('admin.overview.noBookingsYet')} />
        )}
      </Card>
    </div>
  )
}
