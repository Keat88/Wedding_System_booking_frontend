import { useCallback, useEffect, useMemo, useState } from 'react'
import i18n from '../i18n'
import { LANGUAGE_STORAGE_KEY, LanguageContext } from './useLanguage'

function normalized(value) {
  const language = String(value || '').toLowerCase()
  return language.startsWith('km') ? 'km' : 'en'
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => normalized(i18n.language))

  useEffect(() => {
    document.documentElement.lang = language
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  }, [language])

  useEffect(() => {
    const onChange = (value) => setLanguageState(normalized(value))
    i18n.on('languageChanged', onChange)
    return () => i18n.off('languageChanged', onChange)
  }, [])

  const setLanguage = useCallback((value) => {
    const next = normalized(value)
    if (next !== i18n.language) i18n.changeLanguage(next)
  }, [])

  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
