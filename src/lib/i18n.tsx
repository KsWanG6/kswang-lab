/**
 * Language switching (中文 / English).
 *
 * Text that differs by language is written as { zh: '…', en: '…' }; a plain string is used
 * for both languages (names, DOIs, paper titles). Call `t(value)` to pick the current one,
 * and `to('/research')` for an in-site link that stays in the current language.
 *
 * The URL decides the language: /en/… is English, everything else is Chinese. A link therefore
 * always opens in the language it was shared in, also after changing page or reloading.
 */
import React, { createContext, useContext, useEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BASE, Lang, langOfPath, pathInLang } from './sections'

export type { Lang }
export type Bi = { zh: string; en: string }
/** A string shown in both languages, or a { zh, en } pair */
export type T = string | Bi

const STORAGE_KEY = 'lang'

/** The language the visitor picked earlier, if any */
export function savedLang(): Lang | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'en' || v === 'zh' ? v : null
  } catch {
    return null
  }
}

export function saveLang(l: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, l)
  } catch {
    /* storage unavailable: the URL still carries the language */
  }
}

/** Pick the text for a language */
export const pick = (v: T, lang: Lang): string => (typeof v === 'string' ? v : v[lang])

interface LangContextValue {
  lang: Lang
  /** Show this page in another language and remember the choice */
  setLang: (l: Lang) => void
  /** Text for the current language */
  t: (v: T) => string
  /** Full link for an in-site path in the current language: '/research' → '/kswang-lab/en/research/' */
  to: (path: string) => string
}

const LangContext = createContext<LangContextValue>({
  lang: 'zh',
  setLang: () => {},
  t: (v) => pick(v, 'zh'),
  to: (path) => BASE + pathInLang(path, 'zh'),
})

export const LangProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const lang = langOfPath(pathname)

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'
  }, [lang])

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang: (l) => {
        saveLang(l)
        if (l === lang) return
        // The page keeps its scroll position. Without this the browser moves it as well, to follow
        // text that has just become longer or shorter.
        const root = document.documentElement
        root.style.setProperty('overflow-anchor', 'none')
        setTimeout(() => root.style.removeProperty('overflow-anchor'), 1500)
        navigate(pathInLang(pathname, l) + search, { replace: true })
      },
      t: (v) => pick(v, lang),
      to: (path) => BASE + pathInLang(path, lang),
    }),
    [lang, pathname, search, navigate],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
