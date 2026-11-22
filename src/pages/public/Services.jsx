import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ServiceCard } from '../../components/public/Cards'
import { EmptyState, ErrorState, LoadingState, SectionHeading } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import { serviceService } from '../../services/catalogService'

export default function Services() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.services.documentTitle'))
  const state = useFetch(() => serviceService.list({ active: true }), 'services-page')
  const categories = [...new Set((state.data || []).map((item) => item.category).filter(Boolean))]

  return (
    <>
      <section className="page-hero">
        <div className="container-site relative z-10">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.services.hero.eyebrow')}</span>
          <h1 className="display-title mt-5 text-white">{t('public.services.hero.title')}</h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70">
            {t('public.services.hero.subtitle')}
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <SectionHeading
            eyebrow={t('public.services.section.eyebrow')}
            title={t('public.services.section.title')}
            subtitle={t('public.services.section.subtitle')}
          />
          {categories.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {categories.map((category) => (
                <span key={category} className="badge badge-gold">{category}</span>
              ))}
            </div>
          )}
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {state.loading ? (
              <LoadingState label={t('common.loading.services')} className="col-span-full" />
            ) : state.error ? (
              <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} className="col-span-full" />
            ) : state.data?.length ? (
              state.data.map((item, index) => <ServiceCard key={item.id} item={item} index={index} />)
            ) : (
              <EmptyState title={t('public.services.empty.published')} description={t('common.empty.description')} className="col-span-full" />
            )}
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
            <p className="text-sm text-muted">{t('public.services.help')}</p>
            <Link to="/booking" className="btn btn-primary">{t('common.actions.buildBooking')} <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>
    </>
  )
}
