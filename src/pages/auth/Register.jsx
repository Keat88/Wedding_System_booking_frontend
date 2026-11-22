import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { Check } from 'lucide-react'
import { Field, Input } from '../../components/common/ui'
import AuthStatusOverlay from '../../components/auth/AuthStatusOverlay'
import { useAuth } from '../../context/useAuth'
import { useDocumentTitle } from '../../hooks/useFetch'
import { emailRule, minLength, phoneRule, required } from '../../utils/validators'

const benefitKeys = [
  'auth.register.benefit.bookings',
  'auth.register.benefit.payments',
  'auth.register.benefit.checklist',
]

export default function Register() {
  const { t } = useTranslation()
  useDocumentTitle(t('auth.register.title'))
  const { register: registerUser, loading } = useAuth()
  const navigate = useNavigate()
  const [status, setStatus] = useState(null)
  const { register, control, handleSubmit, formState: { errors } } = useForm({ mode: 'onBlur' })
  const password = useWatch({ control, name: 'password' })

  const onSubmit = async (values) => {
    setStatus('loading')
    try {
      await registerUser({ name: values.name, email: values.email, phone: values.phone, password: values.password })
      setStatus('success')
      toast.success(t('messages.auth.accountReady'))
      setTimeout(() => navigate('/customer', { replace: true }), 700)
    } catch (error) {
      setStatus('error')
      toast.error(error.message || t('messages.auth.accountCreateFailed'))
      setTimeout(() => setStatus(null), 1500)
    }
  }

  return (
    <div className="relative animate-fade-up">
      <AuthStatusOverlay status={status} title={status ? t(`auth.register.status.${status}`) : ''} />
      <span className="eyebrow">{t('auth.register.eyebrow')}</span>
      <h1 className="mt-4 text-4xl">{t('auth.register.heading')}</h1>
      <p className="mt-2 text-sm text-muted">{t('auth.register.subtitle')}</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <Field label={t('auth.register.field.fullName')} required error={errors.name?.message}>
          <Input {...register('name', { validate: required(t('validation.labels.fullName')) })} error={errors.name} placeholder={t('auth.register.placeholder.fullName')} />
        </Field>
        <Field label={t('auth.register.field.email')} required error={errors.email?.message}>
          <Input type="email" {...register('email', { validate: { required: required(t('validation.labels.email')), emailRule } })} error={errors.email} placeholder={t('auth.register.placeholder.email')} />
        </Field>
        <Field label={t('auth.register.field.phone')} error={errors.phone?.message}>
          <Input {...register('phone', { validate: phoneRule })} error={errors.phone} placeholder={t('auth.register.placeholder.phone')} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('auth.register.field.password')} required error={errors.password?.message}>
            <Input type="password" {...register('password', { validate: { required: required(t('validation.labels.password')), min: minLength(8, t('validation.labels.password')) } })} error={errors.password} placeholder={t('auth.register.placeholder.password')} />
          </Field>
          <Field label={t('auth.register.field.confirmPassword')} required error={errors.confirm?.message}>
            <Input type="password" {...register('confirm', { validate: { required: required(t('validation.labels.confirmation')), matches: (value) => value === password || t('validation.password.mismatch') } })} error={errors.confirm} placeholder={t('auth.register.placeholder.confirmPassword')} />
          </Field>
        </div>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
          <input type="checkbox" required className="mt-0.5 accent-[#c5a46d]" />
          <span>{t('auth.register.terms')}</span>
        </label>
        <button type="submit" className="btn btn-primary w-full" disabled={loading || Boolean(status)}>
          {loading || status === 'loading' ? t('auth.register.submit.loading') : t('auth.register.submit.label')}
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {benefitKeys.map((key) => (
          <p key={key} className="flex items-center gap-2 text-xs text-muted"><Check size={14} className="text-gold-dark" /> {t(key)}</p>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        {t('auth.register.haveAccount')} <Link to="/login" className="font-semibold text-gold-dark hover:underline">{t('auth.register.signInLink')}</Link>
      </p>
    </div>
  )
}
