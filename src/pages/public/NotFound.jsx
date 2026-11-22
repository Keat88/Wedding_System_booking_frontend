import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-8xl text-gold/40">{t('common.notFound.code')}</p>
      <h1 className="mt-4 text-4xl">{t('common.notFound.title')}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{t('common.notFound.description')}</p>
      <Link to="/" className="btn btn-primary mt-8"><ArrowLeft size={15} /> {t('common.notFound.backHome')}</Link>
    </div>
  )
}
