import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Lightbox from '../../components/public/Lightbox'
import { EmptyState, ErrorState, ImageWithFallback, LoadingState, SectionHeading } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import galleryService from '../../services/catalogService'
import { FALLBACK_IMAGES } from '../../utils/imageFallbacks'

export default function Gallery() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.gallery.documentTitle'))
  const state = useFetch(() => galleryService.list({ active: true }), 'gallery-page')
  const [category, setCategory] = useState('')
  const [index, setIndex] = useState(null)

  const categories = [...new Set((state.data || []).map((item) => item.category).filter(Boolean))]
  const items = useMemo(
    () => (category ? (state.data || []).filter((item) => item.category === category) : state.data || []),
    [state.data, category],
  )

  return (
    <>
      <section className="page-hero">
        <div className="container-site relative z-10">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.gallery.hero.eyebrow')}</span>
          <h1 className="display-title mt-5 text-white">{t('public.gallery.hero.title')}</h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70">{t('public.gallery.hero.subtitle')}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <SectionHeading eyebrow={t('public.gallery.section.eyebrow')} title={t('public.gallery.section.title')} subtitle={t('public.gallery.section.subtitle')} />
          {categories.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              <button type="button" onClick={() => setCategory('')} className={`border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition ${!category ? 'border-gold bg-gold text-white' : 'border-border text-muted hover:border-gold hover:text-gold-dark'}`}>
                {t('public.gallery.filter.all')}
              </button>
              {categories.map((item) => (
                <button key={item} type="button" onClick={() => setCategory(item)} className={`border px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] transition ${category === item ? 'border-gold bg-gold text-white' : 'border-border text-muted hover:border-gold hover:text-gold-dark'}`}>
                  {t('public.gallery.filter.category', { category: item })}
                </button>
              ))}
            </div>
          )}

          {state.loading ? (
            <LoadingState label={t('common.loading.gallery')} className="mt-10" />
          ) : state.error ? (
            <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} className="mt-10" />
          ) : items.length ? (
            <div className="mt-9 grid auto-rows-[190px] grid-cols-2 gap-3 md:auto-rows-[260px] md:grid-cols-3 lg:grid-cols-4">
              {items.map((item, position) => (
                <button key={item.id} type="button" onClick={() => setIndex(position)} className={`group relative overflow-hidden ${position % 7 === 0 ? 'col-span-2 row-span-2' : ''}`}>
                  <ImageWithFallback
                    src={item.image}
                    fallback={FALLBACK_IMAGES.gallery[position % FALLBACK_IMAGES.gallery.length]}
                    alt={t('public.gallery.imageAlt', { title: item.title || t('common.image') })}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-charcoal/65 via-transparent to-transparent p-4 text-left opacity-0 transition group-hover:opacity-100">
                    <span className="text-sm font-semibold text-white">{t('public.gallery.card.title', { title: item.title })}</span>
                    <span className="text-[0.6rem] uppercase tracking-[0.16em] text-white/70">{t('public.gallery.card.category', { category: item.category })}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState className="mt-10" title={t('public.gallery.empty.title')} description={t('public.gallery.empty.description')} />
          )}
        </div>
      </section>

      <Lightbox images={items} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </>
  )
}
