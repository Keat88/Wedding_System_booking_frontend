import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { venueService } from '../../services/venueService'
import { formatCurrency } from '../../utils/formatters'

export default function VenuesManagement() {
  const { t } = useTranslation()

  return (
    <EntityManager
      title={t('admin.venues.title')}
      description={t('admin.venues.description')}
      service={venueService}
      columns={[
        { key: 'name', header: t('admin.common.venue'), render: (row) => <span className="font-medium text-fg">{row.name}</span> },
        { key: 'type', header: t('common.type') },
        { key: 'location', header: t('admin.common.location') },
        { key: 'capacity', header: t('admin.common.capacity') },
        { key: 'price', header: t('admin.venues.hire'), render: (row) => (row.price ? formatCurrency(row.price) : t('admin.venues.onRequest')) },
        { key: 'active', header: t('common.active'), render: (row) => (row.active ? t('common.yes') : t('common.no')) },
      ]}
      fields={[
        { name: 'name', label: t('admin.venues.venueName'), required: true },
        { name: 'type', label: t('common.type'), placeholder: t('admin.venues.typePlaceholder') },
        { name: 'location', label: t('admin.common.location'), required: true },
        { name: 'capacity', label: t('admin.venues.guestCapacity'), type: 'number', required: true },
        { name: 'price', label: t('admin.venues.hireLkr'), type: 'number' },
        { name: 'description', label: t('common.description'), type: 'textarea', colSpan: 2, rows: 4 },
        { name: 'amenities', label: t('admin.venues.amenities'), type: 'list', colSpan: 2 },
        { name: 'image', label: t('admin.common.imageUrl'), colSpan: 2 },
        { name: 'featured', label: t('admin.common.featuredOnHomepage'), type: 'checkbox' },
        { name: 'active', label: t('common.published'), type: 'checkbox' },
      ]}
      searchPlaceholder={t('admin.venues.searchPlaceholder')}
    />
  )
}
