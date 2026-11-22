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
import { BarChart3, CreditCard, Download, Package, TrendingUp } from 'lucide-react'
import { Card, ErrorState, LoadingState, StatCard, StatusBadge } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import adminService from '../../services/adminService'
import { formatCurrency } from '../../utils/formatters'

const tooltipStyle = {
  border: '1px solid var(--border)',
  borderRadius: '3px',
  fontSize: '12px',
  background: 'var(--surface)',
  color: 'var(--fg)',
}

const colors = ['#c5a46d', '#d9a6a0', 'var(--gold-dark)', '#e3d2af', 'var(--muted)']

export default function Reports() {
  const { t } = useTranslation()
  useDocumentTitle(t('admin.reports.documentTitle'))
  const revenue = useFetch(() => adminService.revenue(), 'report-revenue')
  const bookings = useFetch(() => adminService.bookingStats(), 'report-bookings')
  const packages = useFetch(() => adminService.popularPackages(), 'report-packages')
  const venues = useFetch(() => adminService.venueUtilization(), 'report-venues')
  const payments = useFetch(() => adminService.paymentSummary(), 'report-payments')

  const loading = revenue.loading || bookings.loading || packages.loading || venues.loading || payments.loading
  const error = revenue.error || bookings.error || packages.error || venues.error || payments.error
  const retry = () => { revenue.refetch(); bookings.refetch(); packages.refetch(); venues.refetch(); payments.refetch() }

  if (loading) return <LoadingState label={t('common.loading.reports')} />
  if (error) return <ErrorState error={error} onRetry={retry} title={t('common.error.title')} />

  const totalBookings = (bookings.data || []).reduce((sum, item) => sum + item.bookings, 0)
  const totalRevenue = (revenue.data || []).reduce((sum, item) => sum + item.revenue, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">{t('admin.reports.eyebrow')}</span>
          <h2 className="mt-2 text-2xl md:text-3xl">{t('admin.reports.title')}</h2>
          <p className="mt-1 text-sm text-muted">{t('admin.reports.subtitle')}</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => window.print()}><Download size={15} /> {t('common.actions.print')}</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={TrendingUp} label={t('admin.reports.revenueSixMonths')} value={formatCurrency(totalRevenue)} tone="gold" />
        <StatCard icon={BarChart3} label={t('admin.reports.bookingsSixMonths')} value={totalBookings} tone="blue" />
        <StatCard icon={Package} label={t('admin.reports.mostPopularPackage')} value={packages.data?.[0]?.name || t('common.emptyValue')} tone="rose" />
        <StatCard icon={CreditCard} label={t('admin.reports.outstanding')} value={formatCurrency(payments.data?.outstanding)} tone="gold" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-xl">{t('admin.reports.monthlyRevenue')}</h3>
          <p className="mt-1 text-xs text-muted">{t('admin.reports.monthlyRevenueSubtitle')}</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenue.data || []}>
                <defs>
                  <linearGradient id="reportRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c5a46d" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#c5a46d" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} tickFormatter={(value) => `${Math.round(value / 1000)}${t('common.thousandsAbbreviation')}`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatCurrency(value)} />
                <Area type="monotone" dataKey="revenue" stroke="#c5a46d" strokeWidth={2} fill="url(#reportRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl">{t('admin.reports.bookingStatistics')}</h3>
          <p className="mt-1 text-xs text-muted">{t('admin.reports.bookingStatisticsSubtitle')}</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookings.data || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="bookings" name={t('admin.reports.chartBookings')} fill="#c5a46d" radius={[2, 2, 0, 0]} />
                <Bar dataKey="confirmed" name={t('admin.reports.chartConfirmed')} fill="#d9a6a0" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl">{t('admin.common.popularPackages')}</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={packages.data || []} dataKey="bookings" nameKey="name" outerRadius={90} innerRadius={52} paddingAngle={3}>
                  {(packages.data || []).map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl">{t('admin.reports.venueUtilization')}</h3>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={venues.data || []} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--muted)' }} width={115} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="bookings" name={t('admin.reports.chartBookings')} fill="#c5a46d" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-border px-6 py-5"><h3 className="text-xl">{t('admin.reports.packagePerformance')}</h3></div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>{t('admin.common.package')}</th><th>{t('common.bookings')}</th><th>{t('common.revenue')}</th><th>{t('admin.reports.popularity')}</th></tr></thead>
            <tbody>
              {(packages.data || []).map((item) => (
                <tr key={item.name}>
                  <td className="font-medium text-fg">{item.name}</td>
                  <td>{item.bookings}</td>
                  <td>{formatCurrency(item.revenue)}</td>
                  <td><StatusBadge value={item.bookings > 1 ? 'CONFIRMED' : 'PENDING'} label={item.bookings > 1 ? t('admin.reports.highDemand') : t('admin.reports.standard')} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
