import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { adminService } from '../../services/adminService'
import { StatusBadge } from '../../components/common/ui'

const translateStatus = (t, value) => {
  if (!value) return t('common.emptyValue')
  const key = `status.${String(value).toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())}`
  return t(key, { defaultValue: String(value).replace(/_/g, ' ') })
}

const translateRole = (t, value) => {
  if (!value) return t('common.emptyValue')
  return t(`admin.users.roles.${String(value).toLowerCase()}`, { defaultValue: value })
}

export default function UsersManagement() {
  const { t } = useTranslation()

  return (
    <EntityManager
      title={t('admin.users.title')}
      description={t('admin.users.description')}
      service={adminService.users}
      columns={[
        { key: 'name', header: t('admin.users.user'), render: (row) => <span className="font-medium text-fg">{row.name}</span> },
        { key: 'email', header: t('admin.common.email') },
        { key: 'role', header: t('common.role'), render: (row) => <StatusBadge value={row.role} label={translateRole(t, row.role)} /> },
        { key: 'status', header: t('admin.common.status'), render: (row) => <StatusBadge value={row.status} label={translateStatus(t, row.status)} /> },
        { key: 'lastLogin', header: t('admin.users.lastLogin'), render: (row) => (row.lastLogin ? new Date(row.lastLogin).toLocaleDateString('en-GB') : t('common.emptyValue')) },
      ]}
      fields={[
        { name: 'name', label: t('common.fullName'), required: true },
        { name: 'email', label: t('admin.common.email'), type: 'email', required: true },
        { name: 'password', label: t('validation.labels.password'), type: 'text' },
        { name: 'role', label: t('common.role'), type: 'select', required: true, options: [{ value: 'ADMIN', label: t('admin.users.roles.admin') }, { value: 'STAFF', label: t('admin.users.roles.staff') }, { value: 'CUSTOMER', label: t('admin.users.roles.customer') }] },
        { name: 'status', label: t('admin.common.status'), type: 'select', options: [{ value: 'ACTIVE', label: t('status.active') }, { value: 'SUSPENDED', label: t('status.suspended') }] },
      ]}
      searchPlaceholder={t('admin.users.searchPlaceholder')}
    />
  )
}
