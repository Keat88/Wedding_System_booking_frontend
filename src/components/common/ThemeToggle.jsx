import { Monitor, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../context/useTheme'

export default function ThemeToggle({ compact = false }) {
  const { theme, setTheme } = useTheme()
  const { t } = useTranslation()

  const options = [
    { value: 'light', Icon: Sun, label: t('theme.light') },
    { value: 'dark', Icon: Moon, label: t('theme.dark') },
    { value: 'system', Icon: Monitor, label: t('theme.system') },
  ]

  return (
    <div
      className="inline-flex items-center rounded-full border border-border bg-surface-alt p-0.5"
      role="group"
      aria-label={t('theme.toggle')}
    >
      {options.map(({ value, Icon, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => setTheme(value)}
          title={label}
          aria-label={label}
          aria-pressed={theme === value}
          className={`flex items-center justify-center rounded-full transition-colors ${
            compact ? 'h-7 w-7' : 'h-8 px-2.5'
          } ${theme === value ? 'bg-surface text-gold shadow-sm' : 'text-muted hover:text-fg'}`}
        >
          <Icon size={14} strokeWidth={1.8} />
          {!compact && <span className="ms-1.5 hidden text-[0.65rem] font-medium lg:inline">{label}</span>}
        </button>
      ))}
    </div>
  )
}
