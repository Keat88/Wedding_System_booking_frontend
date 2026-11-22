import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { Field, Input } from '../../components/common/ui'
import AuthStatusOverlay from '../../components/auth/AuthStatusOverlay'
import { useAuth } from '../../context/useAuth'
import { useDocumentTitle } from '../../hooks/useFetch'
import { USE_MOCK } from '../../config'
import { emailRule, required } from '../../utils/validators'

export default function Login() {
  const { t } = useTranslation()
  useDocumentTitle(t('auth.login.title'))
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState(null)
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({ mode: 'onBlur' })

  const demoAccounts = [
    { role: t('auth.demo.role.admin'), email: 'admin@everafter.lk', password: 'admin123' },
    { role: t('auth.demo.role.customer'), email: 'customer@everafter.lk', password: 'customer123' },
  ]

  const onSubmit = async (values) => {
    setStatus('loading')
    try {
      const data = await login(values)
      setStatus('success')
      const from = location.state?.from
      const destination = from || (['ADMIN', 'STAFF'].includes(data.user.role) ? '/admin' : '/customer')
      setTimeout(() => navigate(destination, { replace: true }), 6000)
    } catch (error) {
      setStatus('error')
      toast.error(error.message || t('messages.auth.signInFailed'))
      setTimeout(() => setStatus(null), 1500)
    }
  }

  return (
    <div className="relative animate-fade-up">
      <AuthStatusOverlay status={status} title={status ? t(`auth.login.status.${status}`) : ''} />
      <span className="eyebrow">{t('auth.login.eyebrow')}</span>
      <h1 className="mt-4 text-4xl">{t('auth.login.heading')}</h1>
      <p className="mt-2 text-sm text-muted">{t('auth.login.subtitle')}</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <Field label={t('auth.login.field.email')} required error={errors.email?.message}>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <Input type="email" className="pl-10" {...register('email', { validate: { required: required(t('validation.labels.email')), emailRule } })} error={errors.email} placeholder={t('auth.login.placeholder.email')} />
          </div>
        </Field>
        <Field label={t('auth.login.field.password')} required error={errors.password?.message}>
          <div className="relative">
            <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <Input type={showPassword ? 'text' : 'password'} className="px-10" {...register('password', { validate: required(t('validation.labels.password')) })} error={errors.password} placeholder={t('auth.login.placeholder.password')} />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-fg" aria-label={showPassword ? t('auth.login.password.hide') : t('auth.login.password.show')}>
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>
        <button type="submit" className="btn btn-primary w-full" disabled={loading || Boolean(status)}>
          {loading || status === 'loading' ? t('auth.login.submit.loading') : t('auth.login.submit.label')}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {t('auth.login.newHere')} <Link to="/register" className="font-semibold text-gold-dark hover:underline">{t('auth.login.createAccountLink')}</Link>
      </p>
      <p className="mt-3 text-center text-sm"><Link to="/" className="text-muted hover:text-fg">{t('auth.login.backToWebsite')}</Link></p>

      {USE_MOCK && (
        <div className="mt-8 border border-border bg-surface-alt/60 p-4">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold-dark">{t('auth.demo.title')}</p>
          <div className="mt-3 space-y-2">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => { setValue('email', account.email); setValue('password', account.password) }}
                className="flex w-full items-center justify-between text-left text-xs text-muted transition hover:text-fg"
              >
                <span>{t('auth.demo.account', { role: account.role, email: account.email })}</span>
                <span className="text-gold-dark">{t('auth.demo.use')}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
