import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { packageService } from '../../services/packageService'
import { formatCurrency } from '../../utils/formatters'

export default function PackagesManagement() {
  const { t } = useTranslation()
  const categories = ['Intimate', 'Garden', 'Luxury', 'Traditional', 'Destination', 'Bespoke'].map((value) => ({
    value,
    label: t(`admin.packages.category${value}`, { defaultValue: value }),
  }))

  return (
    <EntityManager
      title={t('admin.packages.title')}
      description={t('admin.packages.description')}
      service={packageService}
      columns={[
        { key: 'name', header: t('admin.common.package'), render: (row) => <span className="font-medium text-fg">{row.name}</span> },
        { key: 'category', header: t('admin.common.category'), render: (row) => t(`admin.packages.category${row.category}`, { defaultValue: row.category }) },
        { key: 'price', header: t('common.price'), render: (row) => formatCurrency(row.price) },
        { key: 'capacity', header: t('admin.common.capacity') },
        { key: 'featured', header: t('common.featured'), render: (row) => (row.featured ? t('common.yes') : t('common.no')) },
        { key: 'active', header: t('common.active'), render: (row) => (row.active ? t('common.yes') : t('common.no')) },
      ]}
      fields={[
        { name: 'name', label: t('admin.packages.packageName'), required: true, placeholder: t('admin.packages.namePlaceholder') },
        { name: 'slug', label: t('admin.packages.urlSlug'), placeholder: t('admin.packages.slugPlaceholder') },
        { name: 'category', label: t('admin.common.category'), type: 'select', options: categories, required: true },
        { name: 'price', label: t('admin.common.priceLkr'), type: 'number', required: true },
        { name: 'duration', label: t('common.duration'), placeholder: t('admin.packages.durationPlaceholder') },
        { name: 'capacity', label: t('admin.common.capacity'), placeholder: t('admin.packages.capacityPlaceholder') },
        { name: 'tagline', label: t('admin.packages.tagline'), colSpan: 2 },
        { name: 'description', label: t('common.description'), type: 'textarea', colSpan: 2, rows: 4 },
        { name: 'includes', label: t('admin.packages.includedItems'), type: 'list', colSpan: 2 },
        { name: 'image', label: t('admin.common.imageUrl'), colSpan: 2, placeholder: t('admin.packages.imagePlaceholder') },
        { name: 'rating', label: t('common.rating'), type: 'number', step: '0.1' },
        { name: 'featured', label: t('admin.common.featuredOnHomepage'), type: 'checkbox' },
        { name: 'active', label: t('common.published'), type: 'checkbox' },
      ]}
      searchPlaceholder={t('admin.packages.searchPlaceholder')}
    />
  )
}
