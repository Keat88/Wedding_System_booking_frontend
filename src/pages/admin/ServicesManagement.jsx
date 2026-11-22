import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { serviceService } from '../../services/catalogService'
import { formatCurrency } from '../../utils/formatters'

export default function ServicesManagement() {
  const { t } = useTranslation()
  const categories = ['Photography', 'Decoration', 'Entertainment', 'Beauty', 'Catering', 'Planning'].map((value) => ({
    value,
    label: t(`admin.services.category${value}`, { defaultValue: value }),
  }))

  return (
    <EntityManager
      title={t('admin.services.title')}
      description={t('admin.services.description')}
      service={serviceService}
      columns={[
        { key: 'name', header: t('common.service'), render: (row) => <span className="font-medium text-fg">{row.name}</span> },
        { key: 'category', header: t('admin.common.category'), render: (row) => t(`admin.services.category${row.category}`, { defaultValue: row.category }) },
        { key: 'price', header: t('common.price'), render: (row) => formatCurrency(row.price) },
        { key: 'priceUnit', header: t('admin.services.unit'), render: (row) => t(`mock.priceUnit.${String(row.priceUnit || '').toLowerCase().replace(/-/g, '')}`, { defaultValue: row.priceUnit }) },
        { key: 'active', header: t('common.active'), render: (row) => (row.active ? t('common.yes') : t('common.no')) },
      ]}
      fields={[
        { name: 'name', label: t('admin.services.serviceName'), required: true },
        { name: 'category', label: t('admin.common.category'), type: 'select', options: categories, required: true },
        { name: 'price', label: t('admin.common.priceLkr'), type: 'number', required: true },
        { name: 'priceUnit', label: t('admin.services.priceUnit'), placeholder: t('admin.services.priceUnitPlaceholder') },
        { name: 'description', label: t('common.description'), type: 'textarea', colSpan: 2, rows: 3 },
        { name: 'image', label: t('admin.common.imageUrl'), colSpan: 2 },
        { name: 'active', label: t('common.published'), type: 'checkbox' },
      ]}
      searchPlaceholder={t('admin.services.searchPlaceholder')}
    />
  )
}
