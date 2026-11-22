import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check, Clock, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PackageCard } from '../../components/public/Cards'
import { ErrorState, ImageWithFallback, LoadingState, Rating, SectionHeading } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import packageService from '../../services/packageService'
import { FALLBACK_IMAGES, firstImage } from '../../utils/imageFallbacks'
import { formatCurrency } from '../../utils/formatters'

export default function PackageDetails() {
  const { t } = useTranslation()
  const { identifier } = useParams()
  useDocumentTitle(t('public.packages.documentTitleDetail'))

  const state = useFetch(async () => {
    if (/^\d+$/.test(identifier)) return packageService.get(identifier)
    const all = await packageService.list()
    return all.find((item) => item.slug === identifier) || null
  }, `package-${identifier}`)

  const relatedState = useFetch(() => packageService.list({ active: true }), 'related-packages')
  const item = state.data

  if (state.loading) return <LoadingState label={t('common.loading.package')} className="min-h-[60vh]" />
  if (state.error) return <div className="container-site py-16"><ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} /></div>
  if (!item) return <div className="container-site py-16"><ErrorState title={t('public.packages.detail.notFoundTitle')} error={{ message: t('public.packages.detail.notFoundMessage') }} /></div>

  const ratingLabel = t('public.packages.detail.guestRatingLabel')
  const related = (relatedState.data || []).filter((entry) => entry.id !== item.id).slice(0, 3)

  return (
    <>
      <section className="relative h-[52vh] min-h-[380px] overflow-hidden bg-charcoal">
        <ImageWithFallback
          src={firstImage(item.images || item.image, FALLBACK_IMAGES.packages[0])}
          fallback={FALLBACK_IMAGES.packages[0]}
          alt={t('public.packages.detail.imageAlt', { name: item.name })}
          loading="eager"
          className="absolute inset-0 h-full w-full"
          imgClassName="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent" />
        <div className="container-site relative z-10 flex h-full flex-col justify-end pb-12 text-white">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.packages.detail.category', { category: item.category || t('common.package') })}</span>
          <h1 className="display-title mt-4 max-w-3xl text-white">{t('public.packages.detail.name', { name: item.name })}</h1>
          {item.tagline && <p className="mt-3 max-w-xl text-sm text-white/75 md:text-base">{t('public.packages.detail.tagline', { tagline: item.tagline })}</p>}
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <SectionHeading eyebrow={t('public.packages.detail.experienceEyebrow')} title={t('public.packages.detail.experienceTitle')} />
            <p className="mt-6 text-sm leading-[1.9] text-muted">{t('public.packages.detail.description', { description: item.description })}</p>
            <h2 className="mt-10 text-2xl">{t('public.packages.detail.includedTitle')}</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {(item.includes || []).map((entry) => (
                <div key={entry} className="flex items-start gap-3 border border-border px-4 py-3.5 text-sm text-fg">
                  <Check size={16} className="mt-0.5 shrink-0 text-gold-dark" /> {t('public.packages.detail.includedItem', { item: entry })}
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-8 border-t border-border pt-6">
              {[
                { icon: Clock, label: t('public.packages.detail.durationLabel'), value: t('public.packages.detail.durationValue', { value: item.duration || t('common.emptyValue') }) },
                { icon: Users, label: t('public.packages.detail.capacityLabel'), value: t('public.packages.detail.capacityValue', { value: item.capacity || t('common.emptyValue') }) },
                { icon: Rating, label: ratingLabel, value: item.rating ? t('public.packages.detail.guestRatingValue', { rating: item.rating }) : t('common.emptyValue') },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  {label === ratingLabel ? <Rating value={item.rating} /> : <Icon size={19} strokeWidth={1.4} className="text-gold-dark" />}
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.16em] text-muted">{label}</p>
                    <p className="text-sm font-medium text-fg">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="card p-7">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">{t('public.packages.detail.investmentLabel')}</p>
              <p className="mt-2 font-display text-4xl text-fg">{t('public.packages.detail.price', { price: formatCurrency(item.price) })}</p>
              <p className="mt-2 text-xs text-muted">{t('public.packages.detail.finalQuoteNote')}</p>
              <div className="mt-6 border-t border-border pt-6">
                <Link to={`/booking?package=${item.id}`} className="btn btn-primary w-full">{t('common.actions.bookThisPackage')} <ArrowRight size={15} /></Link>
                <Link to="/contact" className="btn btn-outline mt-3 w-full">{t('common.actions.askQuestion')}</Link>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-4 bg-surface-alt p-5 text-xs leading-relaxed text-muted">
              <span className="font-display text-3xl text-gold">✦</span>
              {t('public.packages.detail.bespokeNote')}
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-pad bg-surface-alt">
          <div className="container-site">
            <SectionHeading eyebrow={t('public.packages.related.eyebrow')} title={t('public.packages.related.title')} />
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {related.map((entry, index) => <PackageCard key={entry.id} item={entry} index={index + 1} compact />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
