import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { ArrowRight, Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Field, Input, SectionHeading, Select, Textarea } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import adminService from '../../services/adminService'
import { contactService } from '../../services/catalogService'

export default function Contact() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.contact.documentTitle'))
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ mode: 'onBlur' })
  const [reference, setReference] = useState('')
  const { data: settings } = useFetch(() => adminService.settings(), 'contact-settings')

  const requiredField = (label) => (value) =>
    (value !== undefined && value !== null && String(value).trim() !== '') || t('validation.required', { label })
  const validEmail = (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || t('validation.email.invalid')
  const validPhone = (value) => !value || /^[0-9+\s()-]{7,20}$/.test(value) || t('validation.phone.invalid')

  const info = [
    { icon: MapPin, label: t('public.contact.info.visitLabel'), value: t('common.contact.address', { address: settings?.address || '42 Garden Lane, Colombo 07, Sri Lanka' }) },
    { icon: Phone, label: t('public.contact.info.callLabel'), value: t('common.contact.phone', { phone: settings?.contactPhone || '+94 11 234 5678' }) },
    { icon: Mail, label: t('public.contact.info.emailLabel'), value: t('common.contact.email', { email: settings?.contactEmail || 'hello@everafter.lk' }) },
    { icon: Clock, label: t('public.contact.info.hoursLabel'), value: t('common.contact.hours', { hours: settings?.businessHours || 'Mon – Sat, 9:00 AM – 6:00 PM' }) },
  ]

  const onSubmit = async (values) => {
    try {
      const response = await contactService.submit(values)
      setReference(response.reference)
      reset()
      toast.success(t('messages.contact.success'))
    } catch (error) {
      toast.error(error.message || t('messages.contact.error'))
    }
  }

  return (
    <>
      <section className="page-hero">
        <div className="container-site relative z-10">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.contact.hero.eyebrow')}</span>
          <h1 className="display-title mt-5 text-white">{t('public.contact.hero.title')}</h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70">{t('public.contact.hero.subtitle')}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHeading eyebrow={t('public.contact.section.eyebrow')} title={t('public.contact.section.title')} subtitle={t('public.contact.section.subtitle')} />
            <div className="mt-9 space-y-5">
              {info.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-surface-alt text-gold-dark"><Icon size={17} strokeWidth={1.5} /></span>
                  <div>
                    <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted">{label}</p>
                    <p className="mt-1 text-sm text-fg">{value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-9 bg-surface-alt p-6">
              <p className="font-display text-xl">{t('public.contact.studio.title')}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t('public.contact.studio.description')}</p>
            </div>
          </div>

          <div className="card p-6 md:p-9">
            {reference ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-alt text-gold-dark"><Send size={24} /></span>
                <h2 className="mt-6 text-3xl">{t('public.contact.success.title')}</h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{t('public.contact.success.description', { reference })}</p>
                <button type="button" className="btn btn-outline mt-7" onClick={() => setReference('')}>{t('public.contact.success.sendAnother')}</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <h2 className="text-2xl">{t('public.contact.form.title')}</h2>
                <p className="mt-1 text-sm text-muted">{t('public.contact.form.subtitle')}</p>
                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  <Field label={t('public.contact.form.fullName')} required error={errors.name?.message}>
                    <Input {...register('name', { validate: requiredField(t('validation.labels.fullName')) })} error={errors.name} placeholder={t('public.contact.form.fullNamePlaceholder')} />
                  </Field>
                  <Field label={t('public.contact.form.email')} required error={errors.email?.message}>
                    <Input type="email" {...register('email', { validate: { required: requiredField(t('validation.labels.email')), emailRule: validEmail } })} error={errors.email} placeholder={t('public.contact.form.emailPlaceholder')} />
                  </Field>
                  <Field label={t('public.contact.form.phone')} error={errors.phone?.message}>
                    <Input {...register('phone', { validate: validPhone })} error={errors.phone} placeholder={t('public.contact.form.phonePlaceholder')} />
                  </Field>
                  <Field label={t('public.contact.form.preferredDate')}>
                    <Input type="date" {...register('eventDate')} error={errors.eventDate} />
                  </Field>
                  <Field label={t('public.contact.form.subject')} required error={errors.subject?.message} className="sm:col-span-2">
                    <Select {...register('subject', { validate: requiredField(t('validation.labels.subject')) })} error={errors.subject} defaultValue="">
                      <option value="">{t('public.contact.form.selectTopic')}</option>
                      <option value="Wedding planning">{t('public.contact.form.subjectWeddingPlanning')}</option>
                      <option value="Package enquiry">{t('public.contact.form.subjectPackageEnquiry')}</option>
                      <option value="Venue viewing">{t('public.contact.form.subjectVenueViewing')}</option>
                      <option value="Other">{t('public.contact.form.subjectOther')}</option>
                    </Select>
                  </Field>
                  <Field label={t('public.contact.form.message')} required error={errors.message?.message} className="sm:col-span-2">
                    <Textarea rows={5} {...register('message', { validate: requiredField(t('validation.labels.message')) })} error={errors.message} placeholder={t('public.contact.form.messagePlaceholder')} />
                  </Field>
                </div>
                <button type="submit" className="btn btn-primary mt-7" disabled={isSubmitting}>
                  {isSubmitting ? t('public.contact.form.sending') : t('public.contact.form.send')} <ArrowRight size={15} />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
