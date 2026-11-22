import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  CreditCard,
  Heart,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react'
import {
  Button,
  EmptyState,
  ErrorState,
  Field,
  ImageWithFallback,
  Input,
  LoadingState,
  Select,
  Textarea,
} from '../../components/common/ui'
import { useFetch, useDocumentTitle } from '../../hooks/useFetch'
import adminService from '../../services/adminService'
import { serviceService } from '../../services/catalogService'
import bookingService from '../../services/bookingService'
import packageService from '../../services/packageService'
import venueService from '../../services/venueService'
import { FALLBACK_IMAGES, firstImage } from '../../utils/imageFallbacks'
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters'

const stepFields = [
  ['packageId'],
  ['venueId'],
  ['serviceIds'],
  ['date', 'time'],
  ['brideName', 'groomName'],
  ['guestCount', 'email', 'phone'],
  ['termsAccepted'],
  [],
]

export default function Booking() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.booking.documentTitle'))
  const [searchParams] = useSearchParams()
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [availability, setAvailability] = useState({ checking: false, data: null, error: null })

  const steps = [
    { key: 'package', label: t('public.booking.steps.package'), icon: Heart },
    { key: 'venue', label: t('public.booking.steps.venue'), icon: MapPin },
    { key: 'services', label: t('public.booking.steps.services'), icon: Check },
    { key: 'dateTime', label: t('public.booking.steps.dateTime'), icon: CalendarDays },
    { key: 'couple', label: t('public.booking.steps.couple'), icon: Users },
    { key: 'contact', label: t('public.booking.steps.contact'), icon: CreditCard },
    { key: 'review', label: t('public.booking.steps.review'), icon: ShieldCheck },
    { key: 'submit', label: t('public.booking.steps.submit'), icon: CheckCircle2 },
  ]

  const packagesState = useFetch(() => packageService.list({ active: true }), 'booking-packages')
  const venuesState = useFetch(() => venueService.list({ active: true }), 'booking-venues')
  const servicesState = useFetch(() => serviceService.list({ active: true }), 'booking-services')
  const settingsState = useFetch(() => adminService.settings(), 'booking-settings')

  const { register, control, setValue, trigger, handleSubmit, getValues, formState: { errors } } = useForm({
    mode: 'onTouched',
    defaultValues: {
      packageId: searchParams.get('package') || '',
      venueId: searchParams.get('venue') || '',
      serviceIds: [],
      date: '',
      time: '16:00',
      brideName: '',
      groomName: '',
      email: '',
      phone: '',
      guestCount: '',
      specialRequests: '',
      termsAccepted: false,
    },
  })

  const values = useWatch({ control }) || {}
  const selectedPackage = (packagesState.data || []).find((item) => String(item.id) === String(values.packageId))
  const selectedVenue = (venuesState.data || []).find((item) => String(item.id) === String(values.venueId))
  const selectedServices = (servicesState.data || []).filter((item) => (values.serviceIds || []).some((id) => String(id) === String(item.id)))

  const pricing = useMemo(() => {
    const packagePrice = selectedPackage?.price || 0
    const venuePrice = selectedVenue?.price || 0
    const servicesTotal = selectedServices.reduce((sum, item) => sum + (Number(item.price) || 0), 0)
    const total = packagePrice + venuePrice + servicesTotal
    const percentage = Number(settingsState.data?.depositPercentage) || 35
    return { packagePrice, venuePrice, servicesTotal, total, deposit: Math.round((total * percentage) / 100), percentage }
  }, [selectedPackage, selectedVenue, selectedServices, settingsState.data])

  useEffect(() => {
    if (!values.date || !values.venueId || step !== 3) return undefined
    let active = true
    const timer = setTimeout(() => {
      setAvailability({ checking: true, data: null, error: null })
      venueService
        .checkAvailability({ date: values.date, venueId: values.venueId })
        .then((data) => active && setAvailability({ checking: false, data, error: null }))
        .catch((error) => active && setAvailability({ checking: false, data: null, error }))
    }, 350)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [values.date, values.venueId, step])

  const goNext = async () => {
    const valid = await trigger(stepFields[step])
    if (step === 3 && availability.data?.available === false) {
      toast.error(t('messages.booking.dateUnavailable'))
      return
    }
    if (!valid) return
    setStep((current) => Math.min(current + 1, steps.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goBack = () => {
    setStep((current) => Math.max(current - 1, 0))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onSubmit = async (payload) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const check = await bookingService.checkAvailability({ date: payload.date, venueId: payload.venueId })
      if (!check.available) {
        setSubmitError({ message: t('messages.booking.noLongerAvailable') })
        return
      }
      const created = await bookingService.create({
        ...payload,
        serviceIds: (payload.serviceIds || []).map(Number),
        guestCount: Number(payload.guestCount),
      })
      setSubmitted(created)
      toast.success(t('messages.booking.success'))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setSubmitError(error)
      toast.error(error.message || t('messages.booking.error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <section className="section-pad bg-surface-alt">
        <div className="container-site max-w-3xl">
          <div className="card p-8 text-center md:p-14">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-alt text-gold-dark"><CheckCircle2 size={30} strokeWidth={1.5} /></span>
            <span className="eyebrow mt-7 justify-center">{t('public.booking.submitted.eyebrow')}</span>
            <h1 className="mt-4 text-4xl">{t('public.booking.submitted.title', { firstName: values.brideName?.split(' ')[0] })}</h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted">
              {t('public.booking.submitted.description')}
            </p>
            <div className="mx-auto mt-8 max-w-md border border-border bg-surface-alt/60 p-6 text-left">
              <div className="flex justify-between border-b border-border py-2 text-sm"><span className="text-muted">{t('public.booking.submitted.referenceLabel')}</span><strong>{t('public.booking.submitted.referenceValue', { reference: submitted.reference })}</strong></div>
              <div className="flex justify-between border-b border-border py-2 text-sm"><span className="text-muted">{t('public.booking.submitted.packageValue', { package: t('common.package') })}</span><strong>{submitted.packageName}</strong></div>
              <div className="flex justify-between border-b border-border py-2 text-sm"><span className="text-muted">{t('public.booking.submitted.venueValue', { venue: t('common.venue') })}</span><strong>{submitted.venueName}</strong></div>
              <div className="flex justify-between border-b border-border py-2 text-sm"><span className="text-muted">{t('common.date')}</span><strong>{t('public.booking.submitted.dateValue', { date: formatDate(submitted.date), time: formatTime(submitted.time) })}</strong></div>
              <div className="flex justify-between py-2 text-sm"><span className="text-muted">{t('public.booking.submitted.statusLabel')}</span><strong className="text-gold-dark">{t('status.pendingReview')}</strong></div>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/customer/bookings" className="btn btn-primary">{t('public.booking.submitted.viewBookings')}</Link>
              <Link to="/" className="btn btn-outline">{t('public.booking.submitted.backToWebsite')}</Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="border-b border-border bg-surface-alt">
        <div className="container-site py-10">
          <span className="eyebrow">{t('public.booking.header.eyebrow')}</span>
          <h1 className="mt-3 text-4xl">{t('public.booking.header.title')}</h1>
          <p className="mt-2 text-sm text-muted">{t('public.booking.header.subtitle')}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <div className="mb-10 overflow-x-auto pb-2">
            <div className="flex min-w-[720px] items-center">
              {steps.map((item, index) => {
                const Icon = item.icon
                const done = index < step
                const active = index === step
                return (
                  <div key={item.key} className="flex flex-1 items-center last:flex-none">
                    <button type="button" onClick={() => index < step && setStep(index)} className="flex flex-col items-center gap-2" disabled={index > step}>
                      <span className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${done ? 'border-gold bg-gold text-white' : active ? 'border-gold text-gold-dark' : 'border-border text-muted'}`}>
                        {done ? <Check size={17} /> : <Icon size={17} strokeWidth={1.6} />}
                      </span>
                      <span className={`whitespace-nowrap text-[0.62rem] font-semibold uppercase tracking-[0.1em] ${active || done ? 'text-fg' : 'text-muted'}`}>
                        {item.label}
                      </span>
                    </button>
                    {index < steps.length - 1 && <span className={`mx-2 mb-6 h-px flex-1 ${done ? 'bg-gold' : 'bg-line'}`} />}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="card min-h-[460px] p-6 md:p-9">
              <div className="mb-7 flex items-center justify-between border-b border-border pb-5">
                <div>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-gold-dark">{t('public.booking.progress.step', { current: step + 1, total: steps.length })}</p>
                  <h2 className="mt-1 text-2xl md:text-3xl">{steps[step].label}</h2>
                </div>
                <span className="font-display text-3xl text-gold/40">{t('public.booking.progress.number', { number: step + 1 })}</span>
              </div>

              {step === 0 && (
                <StepPackages state={packagesState} selected={values.packageId} onSelect={(id) => setValue('packageId', id, { shouldValidate: true })} error={errors.packageId} />
              )}
              {step === 1 && (
                <StepVenues state={venuesState} selected={values.venueId} onSelect={(id) => setValue('venueId', id, { shouldValidate: true })} error={errors.venueId} />
              )}
              {step === 2 && (
                <StepServices
                  state={servicesState}
                  selected={values.serviceIds || []}
                  toggle={(id) => {
                    const current = getValues('serviceIds') || []
                    setValue('serviceIds', current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id], { shouldValidate: true })
                  }}
                />
              )}
              {step === 3 && (
                <StepDateTime register={register} errors={errors} date={values.date} availability={availability} selectedVenue={selectedVenue} />
              )}
              {step === 4 && <StepCouple register={register} errors={errors} />}
              {step === 5 && <StepContact register={register} errors={errors} />}
              {step === 6 && (
                <ReviewStep
                  values={values}
                  pricing={pricing}
                  selectedPackage={selectedPackage}
                  selectedVenue={selectedVenue}
                  selectedServices={selectedServices}
                  register={register}
                  error={errors.termsAccepted}
                />
              )}
              {step === 7 && (
                <SubmitStep values={values} pricing={pricing} submitError={submitError} />
              )}

              <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
                <Button variant="outline" onClick={goBack} disabled={step === 0} icon={ArrowLeft}>{t('public.booking.actions.back')}</Button>
                {step < 6 ? (
                  <Button onClick={goNext} icon={ArrowRight}>{t('public.booking.actions.continue')}</Button>
                ) : step === 6 ? (
                  <Button onClick={goNext} icon={ArrowRight}>{t('public.booking.actions.reviewSubmission')}</Button>
                ) : (
                  <Button onClick={handleSubmit(onSubmit)} loading={submitting} icon={CheckCircle2}>{t('public.booking.actions.submit')}</Button>
                )}
              </div>
            </div>

            <aside className="h-fit lg:sticky lg:top-6">
              <PriceSummary pricing={pricing} selectedPackage={selectedPackage} selectedVenue={selectedVenue} selectedServices={selectedServices} values={values} />
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}

function StepPackages({ state, selected, onSelect, error }) {
  const { t } = useTranslation()

  if (state.loading) return <LoadingState label={t('common.loading.packages')} />
  if (state.error) return <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} />
  if (!state.data?.length) return <EmptyState title={t('public.booking.packages.emptyTitle')} description={t('public.booking.packages.emptyDescription')} action={<Link to="/contact" className="btn btn-outline">{t('common.contactUs')}</Link>} />

  return (
    <div>
      <p className="mb-5 text-sm text-muted">{t('public.booking.packages.intro')}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        {state.data.map((item, index) => (
          <button key={item.id} type="button" onClick={() => onSelect(item.id)} className={`relative overflow-hidden border text-left transition ${String(selected) === String(item.id) ? 'border-gold ring-1 ring-gold' : 'border-border hover:border-gold/60'}`}>
            <ImageWithFallback src={firstImage(item.image, FALLBACK_IMAGES.packages[index % 4])} fallback={FALLBACK_IMAGES.packages[index % 4]} alt={t('public.booking.packages.imageAlt', { name: item.name })} className="h-32 w-full" imgClassName="object-cover" />
            {String(selected) === String(item.id) && <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-gold text-white"><Check size={15} /></span>}
            <div className="p-4">
              <p className="text-[0.6rem] uppercase tracking-[0.14em] text-gold-dark">{t('public.booking.packages.category', { category: item.category })}</p>
              <h3 className="mt-1 text-lg">{t('public.booking.packages.name', { name: item.name })}</h3>
              <p className="mt-2 text-sm font-semibold">{t('public.booking.packages.price', { price: formatCurrency(item.price) })}</p>
            </div>
          </button>
        ))}
      </div>
      {error && <p className="field-error mt-3">{t('public.booking.packages.selectError')}</p>}
    </div>
  )
}

function StepVenues({ state, selected, onSelect, error }) {
  const { t } = useTranslation()

  if (state.loading) return <LoadingState label={t('common.loading.venues')} />
  if (state.error) return <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} />
  if (!state.data?.length) return <EmptyState title={t('public.booking.venues.emptyTitle')} description={t('public.booking.venues.emptyDescription')} />

  return (
    <div>
      <p className="mb-5 text-sm text-muted">{t('public.booking.venues.intro')}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        {state.data.map((item, index) => (
          <button key={item.id} type="button" onClick={() => onSelect(item.id)} className={`relative overflow-hidden border text-left transition ${String(selected) === String(item.id) ? 'border-gold ring-1 ring-gold' : 'border-border hover:border-gold/60'}`}>
            <ImageWithFallback src={firstImage(item.image, FALLBACK_IMAGES.venues[index % 4])} fallback={FALLBACK_IMAGES.venues[index % 4]} alt={t('public.booking.venues.imageAlt', { name: item.name })} className="h-32 w-full" imgClassName="object-cover" />
            {String(selected) === String(item.id) && <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-gold text-white"><Check size={15} /></span>}
            <div className="p-4">
              <p className="text-[0.6rem] uppercase tracking-[0.14em] text-gold-dark">{t('public.booking.venues.typeLocation', { type: item.type, location: item.location })}</p>
              <h3 className="mt-1 text-lg">{item.name}</h3>
              <p className="mt-1 text-xs text-muted">
                {item.price
                  ? t('public.booking.venues.capacityPrice', { capacity: item.capacity, price: formatCurrency(item.price) })
                  : t('public.booking.venues.priceOnRequest')}
              </p>
            </div>
          </button>
        ))}
      </div>
      {error && <p className="field-error mt-3">{t('public.booking.venues.selectError')}</p>}
    </div>
  )
}

function StepServices({ state, selected, toggle }) {
  const { t } = useTranslation()

  if (state.loading) return <LoadingState label={t('common.loading.services')} />
  if (state.error) return <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} />
  if (!state.data?.length) return <EmptyState title={t('public.booking.services.emptyTitle')} description={t('public.booking.services.emptyDescription')} />

  return (
    <div>
      <p className="mb-5 text-sm text-muted">{t('public.booking.services.intro')}</p>
      <div className="space-y-3">
        {state.data.map((item) => {
          const checked = selected.some((id) => String(id) === String(item.id))
          return (
            <button key={item.id} type="button" onClick={() => toggle(item.id)} className={`flex w-full items-center gap-4 border p-4 text-left transition ${checked ? 'border-gold bg-surface-alt/60' : 'border-border hover:border-gold/50'}`}>
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center border ${checked ? 'border-gold bg-gold text-white' : 'border-muted/50'}`}>
                {checked && <Check size={13} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-fg">{t('public.booking.services.name', { name: item.name })}</span>
                <span className="block text-xs text-muted">{t('public.booking.services.description', { description: item.description })}</span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-gold-dark">{t('public.booking.services.price', { price: formatCurrency(item.price) })}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function StepDateTime({ register, errors, date, availability, selectedVenue }) {
  const { t } = useTranslation()

  const validDate = (value) => {
    if (!value) return t('public.booking.dateTime.validation.dateRequired')
    const selected = new Date(value)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return selected >= today || t('public.booking.dateTime.validation.dateFuture')
  }
  const validTime = (value) =>
    (value !== undefined && value !== null && String(value).trim() !== '') || t('public.booking.dateTime.validation.timeRequired')

  return (
    <div>
      <p className="mb-5 text-sm text-muted">{t('public.booking.dateTime.intro')}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('public.booking.dateTime.weddingDate')} required error={errors.date?.message}>
          <Input type="date" {...register('date', { validate: validDate })} error={errors.date} />
        </Field>
        <Field label={t('public.booking.dateTime.ceremonyTime')} required error={errors.time?.message}>
          <Select {...register('time', { validate: validTime })} error={errors.time}>
            {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((time) => (
              <option key={time} value={time}>{t('public.booking.dateTime.timeOption', { time: formatTime(time) })}</option>
            ))}
          </Select>
        </Field>
      </div>

      {selectedVenue && date && (
        <div className={`mt-6 border p-4 text-sm ${availability.checking ? 'border-border bg-surface-alt text-muted' : availability.error ? 'border-rose bg-rose-light/40 text-rose-dark dark:bg-rose/10' : availability.data?.available ? 'border-border bg-surface-alt text-gold-dark' : 'border-rose bg-rose-light/40 text-rose-dark dark:bg-rose/10'}`}>
          {availability.checking ? (
            t('public.booking.dateTime.checking')
          ) : availability.error ? (
            t('public.booking.dateTime.checkUnavailable', { error: availability.error.message })
          ) : availability.data?.available ? (
            <span className="flex items-center gap-2"><CheckCircle2 size={17} /> {t('public.booking.dateTime.available', { venue: selectedVenue.name, date: formatDate(date) })}</span>
          ) : (
            <span className="flex items-center gap-2"><ShieldCheck size={17} /> {t('public.booking.dateTime.booked', { venue: selectedVenue.name, date: formatDate(date) })}</span>
          )}
        </div>
      )}
      {!selectedVenue && <p className="mt-6 text-xs text-muted">{t('public.booking.dateTime.selectVenueHint')}</p>}
    </div>
  )
}

function StepCouple({ register, errors }) {
  const { t } = useTranslation()

  const requiredBride = (value) =>
    (value !== undefined && value !== null && String(value).trim() !== '') || t('public.booking.couple.validation.brideRequired')
  const requiredGroom = (value) =>
    (value !== undefined && value !== null && String(value).trim() !== '') || t('public.booking.couple.validation.groomRequired')

  return (
    <div>
      <p className="mb-5 text-sm text-muted">{t('public.booking.couple.intro')}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('public.booking.couple.brideName')} required error={errors.brideName?.message}>
          <Input {...register('brideName', { validate: requiredBride })} error={errors.brideName} placeholder={t('common.fullName')} />
        </Field>
        <Field label={t('public.booking.couple.groomName')} required error={errors.groomName?.message}>
          <Input {...register('groomName', { validate: requiredGroom })} error={errors.groomName} placeholder={t('common.fullName')} />
        </Field>
      </div>
      <div className="mt-6 bg-surface-alt p-5 text-xs leading-relaxed text-muted">
        <Heart size={18} className="mb-2 text-rose" strokeWidth={1.5} />
        {t('public.booking.couple.note')}
      </div>
    </div>
  )
}

function StepContact({ register, errors }) {
  const { t } = useTranslation()

  const requiredValue = (message) => (value) =>
    (value !== undefined && value !== null && String(value).trim() !== '') || message
  const guestPositive = (value) =>
    value === '' || value === undefined || Number(value) > 0 || t('public.booking.contact.validation.guestPositive')
  const validPhone = (value) =>
    !value || /^[0-9+\s()-]{7,20}$/.test(value) || t('public.booking.contact.validation.phoneInvalid')
  const validEmail = (value) =>
    !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || t('public.booking.contact.validation.emailInvalid')

  return (
    <div>
      <p className="mb-5 text-sm text-muted">{t('public.booking.contact.intro')}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('public.booking.contact.guestCount')} required error={errors.guestCount?.message}>
          <Input type="number" min="1" {...register('guestCount', { validate: { required: requiredValue(t('public.booking.contact.validation.guestRequired')), positive: guestPositive } })} error={errors.guestCount} placeholder={t('public.booking.contact.guestPlaceholder')} />
        </Field>
        <Field label={t('public.booking.contact.contactNumber')} required error={errors.phone?.message}>
          <Input {...register('phone', { validate: { required: requiredValue(t('public.booking.contact.validation.phoneRequired')), phoneRule: validPhone } })} error={errors.phone} placeholder={t('public.booking.contact.phonePlaceholder')} />
        </Field>
        <Field label={t('public.booking.contact.email')} required error={errors.email?.message} className="sm:col-span-2">
          <Input type="email" {...register('email', { validate: { required: requiredValue(t('public.booking.contact.validation.emailRequired')), emailRule: validEmail } })} error={errors.email} placeholder={t('public.booking.contact.emailPlaceholder')} />
        </Field>
        <Field label={t('public.booking.contact.anythingElse')} className="sm:col-span-2" hint={t('public.booking.contact.anythingElseHint')}>
          <Textarea rows={4} {...register('specialRequests')} placeholder={t('public.booking.contact.notesPlaceholder')} />
        </Field>
      </div>
    </div>
  )
}

function ReviewStep({ values, pricing, selectedPackage, selectedVenue, selectedServices, register, error }) {
  const { t } = useTranslation()

  const details = [
    { label: t('public.booking.review.package'), value: selectedPackage?.name },
    { label: t('public.booking.review.venue'), value: selectedVenue?.name },
    { label: t('public.booking.review.date'), value: t('public.booking.review.dateValue', { date: formatDate(values.date), time: formatTime(values.time) }) },
    { label: t('public.booking.review.coupleLabel'), value: t('public.booking.review.coupleValue', { bride: values.brideName, groom: values.groomName }) },
    { label: t('public.booking.review.guests'), value: values.guestCount ? t('public.booking.review.guestsValue', { count: values.guestCount }) : t('common.emptyValue') },
    { label: t('public.booking.review.contactLabel'), value: t('public.booking.review.contactValue', { email: values.email, phone: values.phone }) },
  ]

  return (
    <div>
      <p className="mb-5 text-sm text-muted">{t('public.booking.review.intro')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {details.map((item) => (
          <div key={item.label} className="border border-border p-4">
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">{item.label}</p>
            <p className="mt-1.5 text-sm font-medium text-fg">{item.value || t('common.emptyValue')}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 border border-border p-4">
        <p className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">{t('public.booking.review.additionalServices')}</p>
        <p className="mt-1.5 text-sm text-fg">{selectedServices.length ? t('public.booking.review.serviceNames', { names: selectedServices.map((item) => item.name).join(', ') }) : t('public.booking.review.noneSelected')}</p>
      </div>
      {values.specialRequests && (
        <div className="mt-5 border border-border p-4">
          <p className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">{t('public.booking.review.yourNotes')}</p>
          <p className="mt-1.5 text-sm text-fg">{t('public.booking.review.notesValue', { notes: values.specialRequests })}</p>
        </div>
      )}
      <label className="mt-6 flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" {...register('termsAccepted', { validate: (value) => value === true || t('public.booking.review.validation.terms') })} className="mt-1 accent-[#c5a46d]" />
        <span>{t('public.booking.review.terms')}</span>
      </label>
      {error && <p className="field-error mt-2">{error.message}</p>}
      <p className="mt-4 text-xs text-muted">{t('public.booking.review.estimateLine', { total: formatCurrency(pricing.total), deposit: formatCurrency(pricing.deposit) })}</p>
    </div>
  )
}

function SubmitStep({ values, pricing, submitError }) {
  const { t } = useTranslation()

  return (
    <div>
      <p className="mb-5 text-sm text-muted">{t('public.booking.submit.intro')}</p>
      <div className="border border-gold/40 bg-surface-alt/60 p-6">
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-gold-dark">{t('public.booking.submit.ready')}</p>
        <h3 className="mt-2 text-2xl">{t('public.booking.submit.title', { bride: values.brideName, groom: values.groomName })}</h3>
        <p className="mt-2 text-sm text-muted">{t('public.booking.submit.summary', { date: formatDate(values.date), time: formatTime(values.time), guests: values.guestCount })}</p>
        <div className="mt-5 flex justify-between border-t border-border pt-4 text-sm">
          <span className="text-muted">{t('public.booking.submit.estimatedTotal')}</span>
          <strong>{formatCurrency(pricing.total)}</strong>
        </div>
        <div className="mt-2 flex justify-between text-sm">
          <span className="text-muted">{t('public.booking.submit.depositRequired')}</span>
          <strong className="text-gold-dark">{formatCurrency(pricing.deposit)}</strong>
        </div>
      </div>
      {submitError && <div className="mt-5 border border-rose bg-rose-light/40 p-4 text-sm text-rose-dark dark:bg-rose/10">{t('public.booking.submit.errorMessage', { error: submitError.message })}</div>}
      <p className="mt-5 text-xs leading-relaxed text-muted">
        {t('public.booking.submit.note')}
      </p>
    </div>
  )
}

function PriceSummary({ pricing, selectedPackage, selectedVenue, selectedServices, values }) {
  const { t } = useTranslation()

  return (
    <div className="card p-6">
      <h3 className="text-xl">{t('public.booking.summary.title')}</h3>
      <p className="mt-1 text-xs text-muted">{t('public.booking.summary.subtitle')}</p>
      <div className="mt-5 space-y-3 border-y border-border py-5 text-sm">
        <div className="flex justify-between gap-3">
          <span className="text-muted">{selectedPackage ? t('public.booking.summary.packageWithName', { name: selectedPackage.name }) : t('public.booking.summary.package')}</span>
          <span className="shrink-0 font-medium">{t('public.booking.summary.servicePrice', { price: formatCurrency(pricing.packagePrice) })}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted">{selectedVenue ? t('public.booking.summary.venueWithName', { name: selectedVenue.name }) : t('public.booking.summary.venue')}</span>
          <span className="shrink-0 font-medium">{t('public.booking.summary.servicePrice', { price: formatCurrency(pricing.venuePrice) })}</span>
        </div>
        {selectedServices.map((item) => (
          <div key={item.id} className="flex justify-between gap-3 text-xs">
            <span className="text-muted">{t('public.booking.summary.serviceName', { name: item.name })}</span>
            <span className="shrink-0">{t('public.booking.summary.servicePrice', { price: formatCurrency(item.price) })}</span>
          </div>
        ))}
        {!selectedServices.length && <p className="text-xs text-muted">{t('public.booking.summary.noServices')}</p>}
      </div>
      <div className="mt-5 flex items-baseline justify-between">
        <span className="text-sm font-semibold">{t('public.booking.summary.total')}</span>
        <span className="font-display text-3xl text-gold-dark">{formatCurrency(pricing.total)}</span>
      </div>
      <div className="mt-4 flex justify-between border-t border-border pt-4 text-sm">
        <span className="text-muted">{t('public.booking.summary.deposit', { percentage: pricing.percentage })}</span>
        <strong>{formatCurrency(pricing.deposit)}</strong>
      </div>
      {values.date && (
        <div className="mt-4 flex justify-between text-sm">
          <span className="text-muted">{t('public.booking.summary.weddingDate')}</span>
          <strong>{t('public.booking.summary.weddingDateValue', { date: formatDate(values.date) })}</strong>
        </div>
      )}
      <div className="mt-6 bg-surface-alt p-4 text-xs leading-relaxed text-muted">
        <ShieldCheck size={17} className="mb-2 text-gold-dark" strokeWidth={1.5} />
        {t('public.booking.summary.note')}
      </div>
    </div>
  )
}
