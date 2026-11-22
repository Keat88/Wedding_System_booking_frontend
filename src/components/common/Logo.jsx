import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function Logo({ light = false, compact = false, to = '/' }) {
  const { t } = useTranslation()

  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label={t('common.logo.ariaLabel')}>
      <span className={`flex items-center justify-center border ${light ? 'border-white/40 text-white' : 'border-gold text-gold-dark'} h-9 w-9 rotate-45`}>
        <Sparkles size={16} className="-rotate-45" strokeWidth={1.4} />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.6rem] font-semibold tracking-tight ${light ? 'text-white' : 'text-fg'}`}>
          {t('common.logo.name')}
        </span>
        {!compact && (
          <span className={`mt-1 text-[0.52rem] font-semibold uppercase tracking-[0.42em] ${light ? 'text-white/60' : 'text-gold-dark'}`}>
            {t('common.logo.tagline')}
          </span>
        )}
      </span>
    </Link>
  )
}
