import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check, MapPin, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Lightbox from '../../components/public/Lightbox'
import { ErrorState, ImageWithFallback, LoadingState, SectionHeading } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import venueService from '../../services/venueService'
import { FALLBACK_IMAGES, firstImage } from '../../utils/imageFallbacks'
import { formatCurrency } from '../../utils/formatters'

export default function VenueDetails() {
  const { t } = useTranslation()
  const { id } = useParams()
  useDocumentTitle(t('public.venues.documentTitleDetail'))
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const state = useFetch(() => venueService.get(id), `venue-${id}`)
  const venue = state.data
  const images = venue ? [firstImage(venue.image, FALLBACK_IMAGES.venues[0]), ...(venue.images || [])] : []

  if (state.loading) return <LoadingState label={t('common.loading.venue')} className="min-h-[60vh]" />
  if (state.error || !venue) return <div className="container-site py-16"><ErrorState title={t('common.error.title')} error={state.error || { message: t('public.venues.detail.notFound') }} onRetry={state.refetch} /></div>

  return (
    <>
      <section className="relative h-[54vh] min-h-[380px] overflow-hidden bg-charcoal">
        <ImageWithFallback src={images[0]} fallback={FALLBACK_IMAGES.venues[0]} alt={t('public.venues.detail.imageAlt', { name: venue.name })} loading="eager" className="absolute inset-0 h-full w-full" imgClassName="object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/25 to-transparent" />
        <div className="container-site relative z-10 flex h-full flex-col justify-end pb-12 text-white">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.venues.detail.type', { type: venue.type || t('common.venue') })}</span>
          <h1 className="display-title mt-4 text-white">{t('public.venues.detail.name', { name: venue.name })}</h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-white/80"><MapPin size={15} /> {t('public.venues.detail.location', { location: venue.location })}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <SectionHeading eyebrow={t('public.venues.detail.settingEyebrow')} title={t('public.venues.detail.settingTitle')} />
            <p className="mt-6 text-sm leading-[1.9] text-muted">{t('public.venues.detail.description', { description: venue.description })}</p>

            <h2 className="mt-10 text-2xl">{t('public.venues.detail.amenitiesTitle')}</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {(venue.amenities || []).map((entry) => (
                <div key={entry} className="flex items-center gap-3 border border-border px-4 py-3 text-sm text-fg">
                  <Check size={16} className="shrink-0 text-gold-dark" /> {t('public.venues.detail.amenity', { amenity: entry })}
                </div>
              ))}
            </div>

            <h2 className="mt-10 text-2xl">{t('public.venues.detail.photographsTitle')}</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((image, index) => (
                <button key={index} type="button" onClick={() => setLightboxIndex(index)} className="group relative aspect-square overflow-hidden">
                  <ImageWithFallback src={image} fallback={FALLBACK_IMAGES.venues[index % FALLBACK_IMAGES.venues.length]} alt={t('public.venues.detail.photoAlt', { venueName: venue.name, number: index + 1 })} className="h-full w-full" imgClassName="transition-transform duration-500 group-hover:scale-110" />
                </button>
              ))}
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="card p-7">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">{t('public.venues.detail.hireFrom')}</p>
              <p className="mt-2 font-display text-4xl">{venue.price ? t('public.venues.detail.price', { price: formatCurrency(venue.price) }) : t('public.venues.detail.onRequest')}</p>
              <div className="mt-6 flex items-center gap-3 border-y border-border py-4 text-sm">
                <Users size={18} className="text-gold-dark" />
                <span>{t('public.venues.detail.accommodates', { capacity: venue.capacity })}</span>
              </div>
              <Link to={`/booking?venue=${venue.id}`} className="btn btn-primary mt-6 w-full">{t('common.actions.selectVenue')} <ArrowRight size={15} /></Link>
              <Link to="/contact" className="btn btn-outline mt-3 w-full">{t('common.actions.arrangeViewing')}</Link>
            </div>
          </aside>
        </div>
      </section>

      <Lightbox images={images} index={lightboxIndex} onClose={() => setLightboxIndex(null)} onIndexChange={setLightboxIndex} />
    </>
  )
}
