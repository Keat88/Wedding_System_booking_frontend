import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en/translation.json'
import km from './locales/km/translation.json'

export const LANGUAGE_STORAGE_KEY = 'everafter_language'

function initialLanguage() {
  if (typeof window === 'undefined') return 'en'
  const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (saved === 'en' || saved === 'km') return saved
  return window.navigator.language?.toLowerCase().startsWith('km') ? 'km' : 'en'
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    km: { translation: km },
  },
  lng: initialLanguage(),
  fallbackLng: 'en',
  supportedLngs: ['en', 'km'],
  interpolation: { escapeValue: false },
  returnNull: false,
})

export default i18n
