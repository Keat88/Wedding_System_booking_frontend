import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { scheduleService } from '../../services/catalogService'
import { StatusBadge } from '../../components/common/ui'
import { formatDate, formatTime } from '../../utils/formatters'

const translateStatus = (t, value) => {
  if (!value) return t('common.emptyValue')
  const key = `status.${String(value).toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())}`
  return t(key, { defaultValue: String(value).replace(/_/g, ' ') })
}

export default function SchedulesManagement() {
  const { t } = useTranslation()

  return (
    <EntityManager
      title={t('admin.schedules.title')}
      description={t('admin.schedules.description')}
      service={scheduleService}
      columns={[
        { key: 'title', header: t('admin.schedules.event'), render: (row) => <span className="font-medium text-fg">{row.title}</span> },
        { key: 'bookingId', header: t('admin.schedules.bookingId') },
        { key: 'date', header: t('admin.common.date'), render: (row) => formatDate(row.date) },
        { key: 'time', header: t('admin.common.time'), render: (row) => formatTime(row.time) },
        { key: 'location', header: t('admin.common.location') },
        { key: 'status', header: t('admin.common.status'), render: (row) => <StatusBadge value={row.status} label={translateStatus(t, row.status)} /> },
      ]}
      fields={[
        { name: 'title', label: t('admin.schedules.eventTitle'), required: true },
        { name: 'bookingId', label: t('admin.schedules.bookingId'), type: 'number', required: true },
        { name: 'date', label: t('admin.common.date'), type: 'date', required: true },
        { name: 'time', label: t('admin.common.time'), placeholder: t('admin.schedules.timePlaceholder') },
        { name: 'location', label: t('admin.common.location') },
        { name: 'status', label: t('admin.common.status'), type: 'select', options: [{ value: 'SCHEDULED', label: t('status.scheduled') }, { value: 'COMPLETED', label: t('status.completed') }, { value: 'CANCELLED', label: t('status.cancelled') }] },
        { name: 'notes', label: t('common.notes'), type: 'textarea', colSpan: 2 },
      ]}
      searchPlaceholder={t('admin.schedules.searchPlaceholder')}
    />
  )
}
