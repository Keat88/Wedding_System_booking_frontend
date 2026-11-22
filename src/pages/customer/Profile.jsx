import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Mail, Phone, Save, UserRound } from 'lucide-react'
import { Avatar, Card, ErrorState, Field, Input, LoadingState } from '../../components/common/ui'
import { useAuth } from '../../context/useAuth'
import { useDocumentTitle, useFetch } from '../../hooks/useFetch'
import customerPortalService from '../../services/customerService'
import { emailRule, phoneRule, required } from '../../utils/validators'

const roleLabel = (t, role) => {
  const key = role === 'ADMIN' ? 'auth.demo.role.admin' : role === 'CUSTOMER' ? 'auth.demo.role.customer' : ''
  return key ? t(key) : role || t('common.emptyValue')
}

export default function Profile() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.customer.profile'))
  const { user, refreshUser } = useAuth()
  const state = useFetch(() => customerPortalService.profile(), 'customer-profile')
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ mode: 'onBlur' })

  useEffect(() => {
    if (state.data) reset({ name: state.data.name || '', email: state.data.email || '', phone: state.data.phone || '' })
  }, [state.data, reset])

  const onSubmit = async (values) => {
    try {
      const updated = await customerPortalService.updateProfile(values)
      await refreshUser()
      reset({ name: updated.name, email: updated.email, phone: updated.phone || '' })
      toast.success(t('messages.success.profileUpdated'))
    } catch (error) {
      toast.error(error.message || t('messages.error.profileUpdateFailed'))
    }
  }

  if (state.loading) return <LoadingState label={t('common.loading.profile')} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl">{t('customer.profile.heading')}</h2>
        <p className="mt-1 text-sm text-muted">{t('customer.profile.subtitle')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="p-6 text-center">
          <Avatar name={user?.name} size={88} className="mx-auto" />
          <h3 className="mt-4 text-2xl">{user?.name}</h3>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold-dark">{roleLabel(t, user?.role)}</p>
          <div className="mt-6 space-y-3 border-t border-border pt-5 text-left text-sm text-muted">
            <p className="flex items-center gap-2"><Mail size={15} className="text-gold-dark" /> {user?.email}</p>
            {state.data?.phone && <p className="flex items-center gap-2"><Phone size={15} className="text-gold-dark" /> {state.data.phone}</p>}
            <p className="flex items-center gap-2"><UserRound size={15} className="text-gold-dark" /> {t('customer.profile.accountLabel')}</p>
          </div>
        </Card>

        <Card className="p-6 md:p-8">
          <h3 className="text-xl">{t('customer.profile.editDetails')}</h3>
          <p className="mt-1 text-sm text-muted">{t('customer.profile.editDetailsDescription')}</p>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 grid gap-5 sm:grid-cols-2">
            <Field label={t('customer.profile.form.fullName')} required error={errors.name?.message} className="sm:col-span-2">
              <Input {...register('name', { validate: required(t('validation.labels.fullNameField')) })} error={errors.name} />
            </Field>
            <Field label={t('customer.profile.form.emailAddress')} required error={errors.email?.message}>
              <Input type="email" {...register('email', { validate: { required: required(t('validation.labels.email')), emailRule } })} error={errors.email} />
            </Field>
            <Field label={t('customer.profile.form.phoneNumber')} error={errors.phone?.message}>
              <Input {...register('phone', { validate: phoneRule })} error={errors.phone} />
            </Field>
            <div className="sm:col-span-2">
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}><Save size={15} /> {isSubmitting ? t('customer.profile.form.saving') : t('customer.profile.form.saveChanges')}</button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
