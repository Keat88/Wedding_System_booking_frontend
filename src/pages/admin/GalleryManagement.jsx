import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { galleryService } from '../../services/catalogService'

export default function GalleryManagement() {
  const { t } = useTranslation()

  return (
    <EntityManager
      title={t('admin.gallery.title')}
      description={t('admin.gallery.description')}
      service={galleryService}
      columns={[
        { key: 'title', header: t('common.title'), render: (row) => <span className="font-medium text-fg">{row.title}</span> },
        { key: 'category', header: t('admin.common.category'), render: (row) => t(`mock.gallery.category.${String(row.category || '').toLowerCase()}`, { defaultValue: row.category }) },
        { key: 'image', header: t('admin.common.image'), render: (row) => <span className="block max-w-52 truncate text-xs text-muted">{row.image}</span> },
        { key: 'active', header: t('common.published'), render: (row) => (row.active ? t('common.yes') : t('common.no')) },
      ]}
      fields={[
        { name: 'title', label: t('common.title'), required: true },
        { name: 'category', label: t('admin.common.category'), required: true, placeholder: t('admin.gallery.categoryPlaceholder') },
        { name: 'image', label: t('admin.common.imageUrl'), required: true, colSpan: 2 },
        { name: 'active', label: t('common.published'), type: 'checkbox' },
      ]}
      searchPlaceholder={t('admin.gallery.searchPlaceholder')}
    />
  )
}
