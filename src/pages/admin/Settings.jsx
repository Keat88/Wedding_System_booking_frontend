import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { Save, ShieldCheck } from 'lucide-react'
import { Card, ErrorState, Field, Input, LoadingState, Textarea } from '../../components/common/ui'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import adminService from '../../services/adminService'
import { positiveNumber, required } from '../../utils/validators'

const requiredRule = (t, label) => (value) => {
  const result = required(label)(value)
  return result === true ? true : t('validation.required', { label })
}

const positiveRule = (t, label) => (value) => {
  const result = positiveNumber(label)(value)
  return result === true ? true : t('validation.positiveNumber', { label })
}

export default function Settings() {
  const { t } = useTranslation()
  useDocumentTitle(t('admin.settings.documentTitle'))
  const state = useFetch(() => adminService.settings(), 'admin-settings')
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ mode: 'onBlur' })

  useEffect(() => {
    if (state.data) reset(state.data)
  }, [state.data, reset])

  const onSubmit = async (values) => {
    try {
      await adminService.updateSettings(values)
      toast.success(t('messages.success.settingsSaved'))
      state.refetch()
    } catch (error) {
      toast.error(error.message || t('messages.error.unableToSaveSettings'))
    }
  }

  if (state.loading) return <LoadingState label={t('common.loading.settings')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} title={t('common.error.title')} />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl">{t('admin.settings.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('admin.settings.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 xl:grid-cols-2">
        <Card className="p-6 md:p-8">
          <h3 className="text-xl">{t('admin.settings.studioInformation')}</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label={t('admin.settings.studioName')} required error={errors.studioName?.message}>
              <Input {...register('studioName', { validate: requiredRule(t, t('admin.settings.studioName')) })} error={errors.studioName} />
            </Field>
            <Field label={t('admin.settings.currency')}>
              <Input {...register('currency')} />
            </Field>
            <Field label={t('admin.settings.contactEmail')} required error={errors.contactEmail?.message} className="sm:col-span-2">
              <Input type="email" {...register('contactEmail', { validate: requiredRule(t, t('admin.settings.contactEmail')) })} error={errors.contactEmail} />
            </Field>
            <Field label={t('admin.settings.contactPhone')}>
              <Input {...register('contactPhone')} />
            </Field>
            <Field label={t('admin.settings.businessHours')}>
              <Input {...register('businessHours')} />
            </Field>
            <Field label={t('common.address')} className="sm:col-span-2">
              <Textarea rows={2} {...register('address')} />
            </Field>
            <Field label={t('admin.settings.aboutText')} className="sm:col-span-2">
              <Textarea rows={3} {...register('aboutText')} />
            </Field>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6 md:p-8">
            <h3 className="text-xl">{t('admin.settings.bookingRules')}</h3>
            <p className="mt-1 text-sm text-muted">{t('admin.settings.bookingRulesSubtitle')}</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label={t('admin.settings.depositPercentage')} required error={errors.depositPercentage?.message} hint={t('admin.settings.depositHint')}>
                <Input type="number" min="0" max="100" {...register('depositPercentage', { validate: { required: requiredRule(t, t('admin.settings.depositPercentage')), positive: positiveRule(t, t('admin.settings.depositPercentage')) } })} error={errors.depositPercentage} />
              </Field>
              <Field label={t('admin.settings.cancellationWindow')} hint={t('admin.settings.cancellationHint')}>
                <Input type="number" min="0" {...register('cancellationDays')} />
              </Field>
            </div>
          </Card>

          <Card className="p-6 md:p-8">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-gold-dark" />
              <h3 className="text-xl">{t('admin.settings.accessSecurity')}</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t('admin.settings.securityDescription')}
            </p>
            <div className="mt-5 space-y-2 text-sm">
              {[
                { role: t('admin.settings.roleCodeAdmin'), access: t('admin.settings.roleAdminAccess') },
                { role: t('admin.settings.roleCodeStaff'), access: t('admin.settings.roleStaffAccess') },
                { role: t('admin.settings.roleCodeCustomer'), access: t('admin.settings.roleCustomerAccess') },
              ].map((item) => (
                <div key={item.role} className="flex justify-between border-b border-border py-2.5 last:border-0">
                  <span className="font-medium text-fg">{item.role}</span>
                  <span className="text-muted">{item.access}</span>
                </div>
              ))}
            </div>
          </Card>

          <button type="submit" className="btn btn-primary" disabled={isSubmitting}><Save size={15} /> {isSubmitting ? t('customer.profile.form.saving') : t('admin.settings.saveSettings')}</button>
        </div>
      </form>
    </div>
  )
}
