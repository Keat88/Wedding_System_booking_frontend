import { useTranslation } from 'react-i18next'
import EntityManager from '../../components/admin/EntityManager'
import { testimonialService } from '../../services/catalogService'
import { Rating } from '../../components/common/ui'

export default function TestimonialsManagement() {
  const { t } = useTranslation()

  return (
    <EntityManager
      title={t('admin.testimonials.title')}
      description={t('admin.testimonials.description')}
      service={testimonialService}
      columns={[
        { key: 'customerName', header: t('admin.common.customer'), render: (row) => <span className="font-medium text-fg">{row.customerName}</span> },
        { key: 'comment', header: t('admin.testimonials.review'), render: (row) => <span className="block max-w-72 truncate text-xs text-muted">{row.comment}</span> },
        { key: 'rating', header: t('common.rating'), render: (row) => <Rating value={row.rating} size={12} /> },
        { key: 'approved', header: t('common.approved'), render: (row) => (row.approved ? t('common.yes') : t('common.no')) },
        { key: 'active', header: t('common.published'), render: (row) => (row.active ? t('common.yes') : t('common.no')) },
      ]}
      fields={[
        { name: 'customerName', label: t('admin.testimonials.customerName'), required: true },
        { name: 'rating', label: t('admin.testimonials.ratingScale'), type: 'number', required: true },
        { name: 'eventDate', label: t('admin.testimonials.eventDate'), type: 'date' },
        { name: 'image', label: t('admin.common.imageUrl') },
        { name: 'comment', label: t('admin.testimonials.review'), type: 'textarea', rows: 4, required: true, colSpan: 2 },
        { name: 'approved', label: t('common.approved'), type: 'checkbox' },
        { name: 'active', label: t('common.published'), type: 'checkbox' },
      ]}
      searchPlaceholder={t('admin.testimonials.searchPlaceholder')}
    />
  )
}
