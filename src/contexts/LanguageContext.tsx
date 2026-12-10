import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react'
import { UI_DICTIONARY, type SiteLang, type UiDictionary } from '@/i18n/ui'

export const LANG_STORAGE_KEY = 'dexs_lang'

interface LanguageContextValue {
  lang: SiteLang
  setLang: (next: SiteLang) => void
  toggleLang: () => void
  t: UiDictionary
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readInitialLang(): SiteLang {
  if (typeof window === 'undefined') return 'ENG'
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY) === 'IN' ? 'IN' : 'ENG'
  } catch {
    return 'ENG'
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<SiteLang>(readInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang === 'IN' ? 'id' : 'en'
  }, [lang])

  const setLang = useCallback((next: SiteLang) => {
    setLangState(next)
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, [])

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: SiteLang = prev === 'ENG' ? 'IN' : 'ENG'
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, next)
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
      return next
    })
  }, [])

  const value: LanguageContextValue = {
    lang,
    setLang,
    toggleLang,
    t: UI_DICTIONARY[lang],
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return {
      lang: 'ENG',
      setLang: () => {},
      toggleLang: () => {},
      t: UI_DICTIONARY.ENG,
    }
  }
  return ctx
}
