import { Quote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmptyState, ErrorState, ImageWithFallback, LoadingState, Rating, SectionHeading } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import { testimonialService } from '../../services/catalogService'
import { FALLBACK_IMAGES } from '../../utils/imageFallbacks'

export default function Testimonials() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.testimonials.documentTitle'))
  const state = useFetch(() => testimonialService.list({ active: true }), 'testimonials-page')

  return (
    <>
      <section className="page-hero">
        <div className="container-site relative z-10">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.testimonials.hero.eyebrow')}</span>
          <h1 className="display-title mt-5 text-white">{t('public.testimonials.hero.title')}</h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70">{t('public.testimonials.hero.subtitle')}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <SectionHeading eyebrow={t('public.testimonials.section.eyebrow')} title={t('public.testimonials.section.title')} subtitle={t('public.testimonials.section.subtitle')} center />
          {state.loading ? (
            <LoadingState label={t('common.loading.testimonials')} className="mt-10" />
          ) : state.error ? (
            <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} className="mt-10" />
          ) : state.data?.length ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {state.data.map((item) => (
                <article key={item.id} className="card card-hover p-7 md:p-9">
                  <div className="flex items-start justify-between">
                    <Quote size={30} strokeWidth={1.1} className="text-gold/50" />
                    <Rating value={item.rating} />
                  </div>
                  <p className="mt-5 font-display text-xl leading-relaxed text-fg md:text-2xl">{t('public.testimonials.quote', { comment: item.comment })}</p>
                  <div className="mt-7 flex items-center gap-3 border-t border-border pt-5">
                    <ImageWithFallback
                      src={item.image}
                      fallback={FALLBACK_IMAGES.couple}
                      alt={t('public.testimonials.imageAlt', { customerName: item.customerName })}
                      className="h-11 w-11 rounded-full"
                      imgClassName="rounded-full"
                    />
                    <div>
                      <p className="text-sm font-semibold text-fg">{t('public.testimonials.customerName', { customerName: item.customerName })}</p>
                      <p className="text-xs text-muted">{t('public.testimonials.eventDate', { date: item.eventDate ? new Date(item.eventDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : t('public.testimonials.section.title') })}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState className="mt-10" title={t('public.testimonials.page.emptyTitle')} description={t('public.testimonials.emptyDescription')} />
          )}
        </div>
      </section>
    </>
  )
}
