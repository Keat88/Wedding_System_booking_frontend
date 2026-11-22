import { Outlet } from 'react-router-dom'
import { Quote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Logo from '../components/common/Logo'
import LanguageSelect from '../components/common/LanguageSelect'
import ThemeToggle from '../components/common/ThemeToggle'
import { ImageWithFallback } from '../components/common/ui'
import { FALLBACK_IMAGES } from '../utils/imageFallbacks'

export default function AuthLayout() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen bg-surface">
      <div className="relative hidden w-[46%] overflow-hidden bg-charcoal lg:block">
        <ImageWithFallback src={FALLBACK_IMAGES.hero} fallback={FALLBACK_IMAGES.hero} alt="" loading="eager" className="absolute inset-0 h-full w-full" imgClassName="object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/50 via-charcoal/40 to-charcoal/90" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 xl:p-16">
          <Logo light />
          <div className="max-w-md text-white">
            <Quote size={32} strokeWidth={1.1} className="text-gold-light/70" />
            <p className="mt-5 font-display text-3xl italic leading-snug xl:text-4xl">
              {t('auth.layout.quote')}
            </p>
            <p className="mt-5 text-xs uppercase tracking-[0.22em] text-white/60">{t('common.studio')}</p>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between p-6 lg:p-10">
          <Logo compact />
          <div className="flex items-center gap-1.5">
            <ThemeToggle compact />
            <LanguageSelect compact />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-14">
          <div className="w-full min-w-0 max-w-md"><Outlet /></div>
        </div>
        <p className="pb-6 text-center text-xs text-muted">
          {t('auth.layout.copyright', { year: new Date().getFullYear() })}
        </p>
      </div>
    </div>
  )
}
