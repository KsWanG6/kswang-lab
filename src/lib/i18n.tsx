/**
 * Language switching (中文 / English).
 *
 * Text that differs by language is written as { zh: '…', en: '…' }; a plain string is used
 * for both languages (names, DOIs, paper titles). Call `t(value)` to pick the current one.
 *
 * Starting language, in order: ?lang=en / ?lang=zh in the URL (handy for sharing with
 * international collaborators) → the visitor's last choice → the browser language.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type Lang = 'zh' | 'en'
export type Bi = { zh: string; en: string }
/** A string shown in both languages, or a { zh, en } pair */
export type T = string | Bi

const STORAGE_KEY = 'lang'

function initialLang(): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get('lang')
    if (q === 'en' || q === 'zh') return q
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'zh') return saved
  } catch {
    /* storage unavailable */
  }
  return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

/** Pick the text for a language */
export const pick = (v: T, lang: Lang): string => (typeof v === 'string' ? v : v[lang])

interface LangContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  toggle: () => void
  /** Text for the current language */
  t: (v: T) => string
}

const LangContext = createContext<LangContextValue>({
  lang: 'zh',
  setLang: () => {},
  toggle: () => {},
  t: (v) => pick(v, 'zh'),
})

export const LangProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(initialLang)

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(STORAGE_KEY, l)
      // Keep a shared ?lang= link in step with the choice, so a reload keeps it
      const url = new URL(window.location.href)
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', l)
        window.history.replaceState(window.history.state, '', url)
      }
    } catch {
      /* storage or history unavailable */
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'
  }, [lang])

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      toggle: () => setLang(lang === 'zh' ? 'en' : 'zh'),
      t: (v: T) => pick(v, lang),
    }),
    [lang, setLang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
