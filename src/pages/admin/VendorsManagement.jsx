import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { adminService } from '../../services/adminService'
import { StatusBadge } from '../../components/common/ui'

const translateStatus = (t, value) => {
  if (!value) return t('common.emptyValue')
  const key = `status.${String(value).toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())}`
  return t(key, { defaultValue: String(value).replace(/_/g, ' ') })
}

export default function VendorsManagement() {
  const { t } = useTranslation()

  return (
    <EntityManager
      title={t('admin.vendors.title')}
      description={t('admin.vendors.description')}
      service={adminService.vendors}
      columns={[
        { key: 'name', header: t('admin.vendors.vendor'), render: (row) => <span className="font-medium text-fg">{row.name}</span> },
        { key: 'category', header: t('admin.common.category') },
        { key: 'contactPerson', header: t('admin.vendors.contact') },
        { key: 'phone', header: t('admin.common.phone') },
        { key: 'rating', header: t('common.rating') },
        { key: 'status', header: t('admin.common.status'), render: (row) => <StatusBadge value={row.status} label={translateStatus(t, row.status)} /> },
      ]}
      fields={[
        { name: 'name', label: t('admin.vendors.vendorName'), required: true },
        { name: 'category', label: t('admin.common.category'), required: true },
        { name: 'contactPerson', label: t('admin.vendors.contactPerson') },
        { name: 'email', label: t('admin.common.email'), type: 'email' },
        { name: 'phone', label: t('admin.common.phone') },
        { name: 'rating', label: t('common.rating'), type: 'number', step: '0.1' },
        { name: 'status', label: t('admin.common.status'), type: 'select', options: [{ value: 'ACTIVE', label: t('status.active') }, { value: 'INACTIVE', label: t('status.inactive') }] },
      ]}
      searchPlaceholder={t('admin.vendors.searchPlaceholder')}
    />
  )
}
