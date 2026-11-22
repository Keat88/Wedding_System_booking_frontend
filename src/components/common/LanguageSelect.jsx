import { Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/useLanguage'

export default function LanguageSelect({ compact = false }) {
  const { language, setLanguage } = useLanguage()
  const { t } = useTranslation()

  return (
    <label className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-alt text-fg ${compact ? 'px-2 py-1' : 'px-3 py-1.5'}`}>
      <Globe size={14} strokeWidth={1.8} className="shrink-0 text-gold" aria-hidden="true" />
      <span className="sr-only">{t('language.select')}</span>
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        aria-label={t('language.select')}
        className="cursor-pointer bg-transparent text-xs font-medium outline-none"
      >
        <option value="en" className="bg-surface text-fg">{t('language.english')}</option>
        <option value="km" className="bg-surface text-fg">{t('language.khmer')}</option>
      </select>
    </label>
  )
}
