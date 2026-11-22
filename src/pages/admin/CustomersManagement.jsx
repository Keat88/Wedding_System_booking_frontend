import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { adminService } from '../../services/adminService'
import { StatusBadge } from '../../components/common/ui'

const translateStatus = (t, value) => {
  if (!value) return t('common.emptyValue')
  const key = `status.${String(value).toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())}`
  return t(key, { defaultValue: String(value).replace(/_/g, ' ') })
}

export default function CustomersManagement() {
  const { t } = useTranslation()

  return (
    <EntityManager
      title={t('admin.customers.title')}
      description={t('admin.customers.description')}
      service={adminService.customers}
      columns={[
        { key: 'name', header: t('admin.common.customer'), render: (row) => <span className="font-medium text-fg">{row.name}</span> },
        { key: 'email', header: t('admin.common.email') },
        { key: 'phone', header: t('admin.common.phone') },
        { key: 'bookings', header: t('common.bookings') },
        { key: 'totalSpent', header: t('admin.customers.totalSpent') },
        { key: 'status', header: t('admin.common.status'), render: (row) => <StatusBadge value={row.status} label={translateStatus(t, row.status)} /> },
      ]}
      fields={[
        { name: 'name', label: t('common.fullName'), required: true },
        { name: 'email', label: t('admin.common.email'), type: 'email', required: true },
        { name: 'phone', label: t('admin.common.phone') },
        { name: 'bookings', label: t('admin.customers.bookingCount'), type: 'number' },
        { name: 'totalSpent', label: t('admin.customers.totalSpent'), type: 'number' },
        { name: 'status', label: t('admin.common.status'), type: 'select', options: [{ value: 'ACTIVE', label: t('status.active') }, { value: 'INACTIVE', label: t('status.inactive') }] },
      ]}
      searchPlaceholder={t('admin.customers.searchPlaceholder')}
    />
  )
}
