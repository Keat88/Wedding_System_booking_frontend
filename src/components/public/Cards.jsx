import { ArrowUpRight, Check, MapPin, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FALLBACK_IMAGES, firstImage } from '../../utils/imageFallbacks'
import { formatCurrency } from '../../utils/formatters'
import { ImageWithFallback, Rating } from '../common/ui'

export function PackageCard({ item, index = 0, compact = false }) {
  const { t } = useTranslation()

  return (
    <Link to={`/packages/${item.slug || item.id}`} className="card card-hover group block overflow-hidden">
      <div className="relative h-56 overflow-hidden sm:h-64">
        <ImageWithFallback
          src={firstImage(item.images || item.image, FALLBACK_IMAGES.packages[index % FALLBACK_IMAGES.packages.length])}
          fallback={FALLBACK_IMAGES.packages[index % FALLBACK_IMAGES.packages.length]}
          alt={t('public.packages.card.imageAlt', { name: item.name })}
          className="h-full w-full"
          imgClassName="transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 bg-surface/95 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-gold-dark">
          {t('public.packages.card.category', { category: item.category || t('common.package') })}
        </span>
        {item.featured && !compact && (
          <span className="absolute right-4 top-4 bg-gold px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-white">{t('public.packages.card.featured')}</span>
        )}
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl leading-tight transition-colors group-hover:text-gold-dark">{item.name}</h3>
          <ArrowUpRight size={18} className="mt-1 shrink-0 text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        {!compact && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{t('public.packages.card.tagline', { tagline: item.tagline || item.description })}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">{t('public.packages.card.startingFrom')}</p>
            <p className="mt-0.5 text-lg font-semibold text-fg">{t('public.packages.card.price', { price: formatCurrency(item.price) })}</p>
          </div>
          {item.rating ? <Rating value={item.rating} /> : <span className="text-xs text-muted">{t('public.packages.card.duration', { duration: item.duration })}</span>}
        </div>
      </div>
    </Link>
  )
}

export function VenueCard({ item, index = 0 }) {
  const { t } = useTranslation()
  const fallback = FALLBACK_IMAGES.venues[index % FALLBACK_IMAGES.venues.length]

  return (
    <Link to={`/venues/${item.id}`} className="card card-hover group block overflow-hidden">
      <div className="relative h-60 overflow-hidden">
        <ImageWithFallback
          src={firstImage(item.images || item.image, fallback)}
          fallback={fallback}
          alt={t('public.venues.card.imageAlt', { name: item.name })}
          className="h-full w-full"
          imgClassName="transition-transform duration-700 group-hover:scale-105"
        />
        {item.type && (
          <span className="absolute bottom-4 left-4 bg-charcoal/85 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-white">{t('public.venues.card.type', { type: item.type })}</span>
        )}
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl leading-tight transition-colors group-hover:text-gold-dark">{item.name}</h3>
          <ArrowUpRight size={18} className="mt-1 shrink-0 text-gold" />
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><MapPin size={13} /> {t('public.venues.card.location', { location: item.location })}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><Users size={14} /> {t('public.venues.card.guests', { capacity: item.capacity })}</span>
          <span className="font-semibold text-fg">{item.price ? t('public.venues.card.pricePerEvent', { price: formatCurrency(item.price) }) : t('common.actions.enquire')}</span>
        </div>
      </div>
    </Link>
  )
}

const iconMap = {
  Camera: 'Camera',
  Flower2: 'Flower2',
  Music2: 'Music2',
  Sparkles: 'Sparkles',
  UtensilsCrossed: 'UtensilsCrossed',
  Clapperboard: 'Clapperboard',
}

export function ServiceCard({ item }) {
  const { t } = useTranslation()

  return (
    <div className="card card-hover overflow-hidden">
      <div className="relative h-48 overflow-hidden">
        <ImageWithFallback
          src={firstImage(item.image, FALLBACK_IMAGES.services)}
          fallback={FALLBACK_IMAGES.services}
          alt={t('public.servicesCard.imageAlt', { name: item.name })}
          className="h-full w-full"
          imgClassName="transition-transform duration-700 hover:scale-105"
        />
      </div>
      <div className="px-6 py-6">
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-gold-dark">{t('public.servicesCard.category', { category: item.category || iconMap[item.icon] || t('common.service') })}</p>
        <h3 className="mt-2 text-xl">{t('public.servicesCard.name', { name: item.name })}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t('public.servicesCard.description', { description: item.description })}</p>
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm font-semibold text-fg">
            {t('public.servicesCard.price', { price: formatCurrency(item.price) })} <span className="text-xs font-normal text-muted">{t('public.servicesCard.priceUnit', { unit: item.priceUnit || 'event' })}</span>
          </span>
          <span className="flex items-center gap-1 text-[0.62rem] font-semibold uppercase tracking-wider text-gold-dark"><Check size={13} /> {t('status.available')}</span>
        </div>
      </div>
    </div>
  )
}
