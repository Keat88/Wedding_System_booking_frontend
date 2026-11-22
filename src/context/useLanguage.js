import { createContext, useContext } from 'react'
import { LANGUAGE_STORAGE_KEY } from '../i18n'

export { LANGUAGE_STORAGE_KEY }

export const LanguageContext = createContext(null)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within LanguageProvider')
  return context
}
