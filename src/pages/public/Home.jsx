import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import {
  ArrowDown,
  ArrowRight,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Heart,
  Mail,
  MapPin,
  Phone,
  Quote,
  Sparkles,
} from 'lucide-react'
import { PackageCard, ServiceCard, VenueCard } from '../../components/public/Cards'
import {
  EmptyState,
  ErrorState,
  ImageWithFallback,
  LoadingState,
  Rating,
  SectionHeading,
  Skeleton,
} from '../../components/common/ui'
import { useFetch } from '../../hooks/useFetch'
import { useDocumentTitle } from '../../hooks/useFetch'
import adminService from '../../services/adminService'
import galleryService, { serviceService, testimonialService } from '../../services/catalogService'
import packageService from '../../services/packageService'
import venueService from '../../services/venueService'
import { FALLBACK_IMAGES } from '../../utils/imageFallbacks'

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.5 },
}

function SectionBody({ state, render, skeleton, emptyTitle }) {
  const { t } = useTranslation()
  const title = emptyTitle || t('common.empty.title')

  if (state.loading) return skeleton
  if (state.error) return <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} />
  if (!state.data?.length) return <EmptyState title={title} description={t('common.empty.description')} />
  return render(state.data)
}

export default function Home() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.home.documentTitle'))
  const [testimonialIndex, setTestimonialIndex] = useState(0)

  const packagesState = useFetch(() => packageService.featured(), 'home-packages')
  const venuesState = useFetch(() => venueService.featured(), 'home-venues')
  const servicesState = useFetch(() => serviceService.list({ active: true }), 'home-services')
  const galleryState = useFetch(() => galleryService.list({ active: true }), 'home-gallery')
  const testimonialsState = useFetch(() => testimonialService.list({ active: true }), 'home-testimonials')
  const settingsState = useFetch(() => adminService.settings(), 'home-settings')

  const testimonials = testimonialsState.data || []
  const activeTestimonial = testimonials[testimonialIndex]

  return (
    <>
      <section className="relative flex min-h-[88vh] items-center overflow-hidden bg-charcoal">
        <ImageWithFallback
          src={FALLBACK_IMAGES.hero}
          fallback={FALLBACK_IMAGES.hero}
          alt={t('public.home.hero.imageAlt')}
          loading="eager"
          className="absolute inset-0 h-full w-full"
          imgClassName="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 via-charcoal/60 to-charcoal/20" />
        <div className="container-site relative z-10 py-24 text-white md:py-32">
          <motion.div {...reveal} className="max-w-3xl">
            <span className="inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-gold-light dark:text-gold">
              <Sparkles size={16} strokeWidth={1.4} /> {t('public.home.hero.studio')}
            </span>
            <h1 className="display-title mt-7 font-display text-white">
              {t('public.home.hero.title')}
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
              {t('public.home.hero.subtitle')}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/booking" className="btn btn-primary btn-lg">{t('common.bookYourDate')} <ArrowRight size={16} /></Link>
              <Link to="/packages" className="btn btn-outline btn-lg border-white/40 text-white hover:border-gold hover:text-gold-light">
                {t('common.actions.explorePackages')}
              </Link>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-white/60">
          <span className="text-[0.58rem] uppercase tracking-[0.3em]">{t('public.home.hero.scroll')}</span>
          <ArrowDown size={16} className="animate-bounce" />
        </div>
      </section>

      <section className="border-b border-border bg-surface-alt">
        <div className="container-site grid gap-6 py-9 sm:grid-cols-3">
          {[
            { icon: Heart, value: t('public.home.stats.celebrationsValue'), label: t('public.home.stats.celebrationsLabel') },
            { icon: CalendarCheck, value: t('public.home.stats.experienceValue'), label: t('public.home.stats.experienceLabel') },
            { icon: Sparkles, value: t('public.home.stats.partnersValue'), label: t('public.home.stats.partnersLabel') },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center justify-center gap-4 sm:justify-start">
              <Icon size={22} strokeWidth={1.3} className="text-gold" />
              <div>
                <p className="text-xl font-semibold text-fg">{value}</p>
                <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <motion.div {...reveal}>
            <SectionHeading
              eyebrow={t('public.home.services.eyebrow')}
              title={t('public.home.services.title')}
              subtitle={t('public.home.services.subtitle')}
              center
              action={<Link to="/services" className="link-underline">{t('public.home.services.viewAll')} <ArrowRight size={13} className="inline" /></Link>}
            />
          </motion.div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <SectionBody
              state={servicesState}
              emptyTitle={t('public.services.empty.published')}
              skeleton={Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-96" />)}
              render={(items) => items.slice(0, 3).map((item, index) => <ServiceCard key={item.id} item={item} index={index} />)}
            />
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface-alt">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow={t('public.home.packages.eyebrow')}
              title={t('public.home.packages.title')}
              subtitle={t('public.home.packages.subtitle')}
            />
            <Link to="/packages" className="link-underline">{t('public.home.packages.seeAll')} <ArrowRight size={13} className="inline" /></Link>
          </div>
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            <SectionBody
              state={packagesState}
              emptyTitle={t('public.packages.empty.published')}
              skeleton={Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-96" />)}
              render={(items) => items.slice(0, 3).map((item, index) => <PackageCard key={item.id} item={item} index={index} />)}
            />
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow={t('public.home.venues.eyebrow')}
              title={t('public.home.venues.title')}
              subtitle={t('public.home.venues.subtitle')}
            />
            <Link to="/venues" className="link-underline">{t('public.home.venues.browse')} <ArrowRight size={13} className="inline" /></Link>
          </div>
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            <SectionBody
              state={venuesState}
              emptyTitle={t('public.venues.empty.published')}
              skeleton={Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-80" />)}
              render={(items) => items.slice(0, 3).map((item, index) => <VenueCard key={item.id} item={item} index={index} />)}
            />
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface-alt">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow={t('public.home.gallery.eyebrow')} title={t('public.home.gallery.title')} subtitle={t('public.home.gallery.subtitle')} />
            <Link to="/gallery" className="link-underline">{t('public.home.gallery.viewFull')} <ArrowRight size={13} className="inline" /></Link>
          </div>
          <div className="mt-12 grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[210px] md:grid-cols-4">
            <SectionBody
              state={galleryState}
              emptyTitle={t('public.home.gallery.emptyTitle')}
              skeleton={Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className="h-full" />)}
              render={(items) => items.slice(0, 8).map((item, index) => (
                <Link
                  key={item.id}
                  to="/gallery"
                  className={`group relative overflow-hidden ${index === 0 || index === 5 ? 'col-span-2 row-span-2' : ''}`}
                >
                  <ImageWithFallback
                    src={item.image}
                    fallback={FALLBACK_IMAGES.gallery[index % FALLBACK_IMAGES.gallery.length]}
                    alt={t('public.gallery.imageAlt', { title: item.title || t('common.image') })}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-end bg-gradient-to-t from-charcoal/60 to-transparent p-4 text-xs font-semibold uppercase tracking-[0.14em] text-white opacity-0 transition group-hover:opacity-100">
                    {item.title || item.category}
                  </span>
                </Link>
              ))}
            />
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <div className="relative h-[420px] overflow-hidden md:h-[560px]">
            <ImageWithFallback
              src={FALLBACK_IMAGES.about}
              fallback={FALLBACK_IMAGES.about}
              alt={t('public.home.about.imageAlt')}
              className="h-full w-full"
            />
            <div className="absolute bottom-0 right-0 bg-surface px-7 py-6 shadow-lg">
              <p className="font-display text-3xl text-gold-dark">{t('public.home.about.yearsValue')}</p>
              <p className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">{t('public.home.about.yearsLabel')}</p>
            </div>
          </div>
          <div>
            <SectionHeading
              eyebrow={t('public.home.about.eyebrow')}
              title={t('public.home.about.title')}
              subtitle={t('public.home.about.subtitle')}
            />
            <div className="mt-8 space-y-6">
              {[
                { title: t('public.home.about.feature1Title'), text: t('public.home.about.feature1Text') },
                { title: t('public.home.about.feature2Title'), text: t('public.home.about.feature2Text') },
                { title: t('public.home.about.feature3Title'), text: t('public.home.about.feature3Text') },
                { title: t('public.home.about.feature4Title'), text: t('public.home.about.feature4Text') },
              ].map((item, index) => (
                <div key={item.title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-gold/40 font-display text-sm text-gold-dark">0{index + 1}</span>
                  <div>
                    <h3 className="text-lg">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/about" className="link-underline mt-9 inline-flex">{t('common.actions.ourStory')} <ArrowRight size={13} /></Link>
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface-alt">
        <div className="container-site">
          <SectionHeading eyebrow={t('public.testimonials.section.eyebrow')} title={t('public.home.testimonials.title')} subtitle={t('public.home.testimonials.subtitle')} center />
          <div className="mx-auto mt-12 max-w-3xl">
            {testimonialsState.loading ? (
              <LoadingState label={t('common.loading.stories')} />
            ) : testimonialsState.error ? (
              <ErrorState title={t('common.error.title')} error={testimonialsState.error} onRetry={testimonialsState.refetch} />
            ) : !activeTestimonial ? (
              <EmptyState title={t('public.testimonials.home.emptyTitle')} description={t('public.testimonials.emptyDescription')} />
            ) : (
              <div className="card relative px-7 py-10 text-center md:px-14 md:py-14">
                <Quote className="mx-auto mb-5 text-gold/50" size={36} strokeWidth={1.2} />
                <p className="font-display text-2xl leading-relaxed text-fg md:text-3xl">{t('public.testimonials.quote', { comment: activeTestimonial.comment })}</p>
                <div className="mt-7 flex justify-center"><Rating value={activeTestimonial.rating} size={16} /></div>
                <p className="mt-3 text-sm font-semibold uppercase tracking-[0.16em] text-gold-dark">{t('public.testimonials.customerName', { customerName: activeTestimonial.customerName })}</p>
                {activeTestimonial.eventDate && <p className="mt-1 text-xs text-muted">{t('public.testimonials.eventDate', { date: activeTestimonial.eventDate })}</p>}
                {testimonials.length > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-3">
                    <button type="button" onClick={() => setTestimonialIndex((index) => (index - 1 + testimonials.length) % testimonials.length)} className="rounded-full border border-border p-2 text-muted transition hover:border-gold hover:text-gold-dark" aria-label={t('public.testimonials.carousel.previous')}>
                      <ChevronLeft size={18} />
                    </button>
                    <div className="flex gap-1.5">
                      {testimonials.map((item, index) => (
                        <button key={item.id} type="button" onClick={() => setTestimonialIndex(index)} aria-label={t('public.testimonials.carousel.show', { number: index + 1 })} className={`h-1.5 rounded-full transition-all ${index === testimonialIndex ? 'w-6 bg-gold' : 'w-1.5 bg-gold/30'}`} />
                      ))}
                    </div>
                    <button type="button" onClick={() => setTestimonialIndex((index) => (index + 1) % testimonials.length)} className="rounded-full border border-border p-2 text-muted transition hover:border-gold hover:text-gold-dark" aria-label={t('public.testimonials.carousel.next')}>
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-charcoal">
        <ImageWithFallback src={FALLBACK_IMAGES.cta} fallback={FALLBACK_IMAGES.cta} alt="" className="absolute inset-0 h-full w-full" imgClassName="object-cover opacity-25" />
        <div className="container-site relative z-10 py-20 text-center text-white md:py-28">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.home.cta.eyebrow')}</span>
          <h2 className="display-title mt-5 text-white">{t('public.home.cta.title')}</h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/65">
            {t('public.home.cta.subtitle')}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/booking" className="btn btn-primary btn-lg">{t('common.actions.startBooking')} <ArrowRight size={16} /></Link>
            <Link to="/contact" className="btn btn-outline btn-lg border-white/40 text-white hover:border-gold hover:text-gold-light">{t('common.actions.talkToUs')}</Link>
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="container-site grid gap-8 py-12 md:grid-cols-3">
          {[
            { icon: MapPin, label: t('public.home.contact.visitLabel'), value: t('common.contact.address', { address: settingsState.data?.address || '42 Garden Lane, Colombo 07' }) },
            { icon: Phone, label: t('common.callUs'), value: t('common.contact.phone', { phone: settingsState.data?.contactPhone || '+94 11 234 5678' }) },
            { icon: Mail, label: t('public.home.contact.writeToUs'), value: t('common.contact.email', { email: settingsState.data?.contactEmail || 'hello@everafter.lk' }) },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-surface-alt text-gold-dark"><Icon size={18} strokeWidth={1.5} /></span>
              <div>
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">{label}</p>
                <p className="mt-1 text-sm font-medium text-fg">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
