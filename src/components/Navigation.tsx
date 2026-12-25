/**
 * Floating glass navigation bar.
 * - Wide screens (lg and up): every page in one row
 * - Phones and tablets: lab name and a menu button that opens the full list of pages
 * The language, search and theme buttons are always visible. The "/" key opens the search as well.
 */
import React, { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useTheme } from '../hooks/use-theme'
import { useLang } from '../lib/i18n'
import { BASE, pathInLang, sectionPath } from '../lib/sections'
import { SEARCH_FIELD } from './search/SearchPage'

interface NavigationProps {
  /** Callback to switch section */
  onNavigate: (section: string) => void
  /** Active section id */
  currentSection: string
}

const NAV_ITEMS = [
  { id: 'home', label: { zh: '首頁', en: 'Home' } },
  { id: 'people', label: { zh: '成員', en: 'People' } },
  { id: 'research', label: { zh: '研究', en: 'Research' } },
  { id: 'publications', label: { zh: '發表', en: 'Publications' } },
  { id: 'news', label: { zh: '最新消息', en: 'News' } },
  { id: 'join', label: { zh: '加入我們', en: 'Join Us' } },
  { id: 'industry', label: { zh: '產學合作', en: 'Industry' } },
  { id: 'contact', label: { zh: '聯絡', en: 'Contact' } },
]

const Navigation: React.FC<NavigationProps> = ({ onNavigate, currentSection }) => {
  const { theme, toggle } = useTheme()
  const { lang, setLang, t, to } = useLang()
  const { pathname, search } = useLocation()
  const other = lang === 'zh' ? 'en' : 'zh'
  const [open, setOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  // The open menu closes on Escape, on a click elsewhere, and when focus moves past it
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    const onOutside = (e: Event) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
    }
  }, [open])

  /** Opens the search page, or puts the cursor in its field when it is already shown */
  const openSearch = () => {
    setOpen(false)
    document.getElementById(SEARCH_FIELD)?.focus({ preventScroll: true })
    onNavigate('search')
  }
  const latestOpenSearch = useRef(openSearch)
  latestOpenSearch.current = openSearch
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as Element | null)?.closest?.('input, textarea, select, [contenteditable], dialog')) return
      e.preventDefault()
      latestOpenSearch.current()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const link = (id: string, label: string, className: string) => (
    <a
      key={id}
      href={to(sectionPath(id))}
      onClick={(e) => {
        // Plain clicks stay in-app; Cmd/Ctrl/middle-click open the page's own URL in a new tab
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        setOpen(false)
        onNavigate(id)
      }}
      className={`${className} ${
        currentSection === id ? 'bg-ios-blue text-white' : 'text-ios-label hover:bg-ios-fill'
      }`}
      aria-current={currentSection === id ? 'page' : undefined}
    >
      {label}
    </a>
  )

  return (
    <nav
      ref={nav}
      className="fixed left-1/2 top-3 z-50 w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2 sm:top-5 md:top-6 lg:w-auto lg:max-w-none"
      aria-label={t({ zh: '主要導覽', en: 'Primary' })}
    >
      <div className="glass flex items-center rounded-full py-2 pl-2 pr-2 sm:py-2.5 sm:pl-3 sm:pr-3">
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) =>
            link(
              item.id,
              t(item.label),
              'whitespace-nowrap rounded-full px-3.5 py-2.5 text-[17px] xl:px-4 font-medium tracking-normal transition-colors duration-300',
            ),
          )}
        </div>
        <a href={to('/')} onClick={() => setOpen(false)} className="mr-auto whitespace-nowrap px-3 py-2 text-[17px] font-semibold text-ios-label max-[413px]:px-2 max-[359px]:px-1.5 max-[359px]:text-[16px] lg:hidden">
          KSWang Lab
        </a>

        <div className="flex flex-shrink-0 items-center gap-1 max-[413px]:gap-0.5 max-[359px]:gap-0 lg:ml-1 lg:border-l lg:border-ios-sep lg:pl-2">
          {/* A real link to the same page in the other language, so search engines find both */}
          <a
            href={BASE + pathInLang(pathname, other) + search}
            hrefLang={other === 'en' ? 'en' : 'zh-Hant'}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
              e.preventDefault()
              setLang(other)
            }}
            aria-label={other === 'en' ? 'EN, switch to English' : '中，切換為中文'}
            title={other === 'en' ? 'English' : '中文'}
            className="flex h-10 flex-shrink-0 items-center justify-center rounded-full px-3 text-[15px] font-semibold text-ios-label ring-1 ring-inset ring-ios-sep hover:bg-ios-fill max-[359px]:px-2 sm:h-11 sm:text-[16px]"
          >
            {other === 'en' ? 'EN' : '中'}
          </a>
          <a
            href={to(sectionPath('search'))}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
              e.preventDefault()
              openSearch()
            }}
            aria-label={t({ zh: '搜尋', en: 'Search' })}
            title={t({ zh: '搜尋（/）', en: 'Search (/)' })}
            aria-keyshortcuts="/"
            aria-current={currentSection === 'search' ? 'page' : undefined}
            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full max-[359px]:w-9 sm:h-11 sm:w-11 ${
              currentSection === 'search' ? 'bg-ios-blue text-white' : 'text-ios-label hover:bg-ios-fill'
            }`}
          >
            <Search className="h-5 w-5" />
          </a>
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? t({ zh: '切換為淺色模式', en: 'Switch to light mode' }) : t({ zh: '切換為深色模式', en: 'Switch to dark mode' })}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-ios-label hover:bg-ios-fill max-[359px]:w-9 sm:h-11 sm:w-11"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="nav-menu"
            className="flex h-10 flex-shrink-0 items-center gap-1.5 rounded-full bg-ios-fill px-3.5 text-[15px] font-semibold text-ios-label max-[359px]:px-3 sm:h-11 sm:text-[16px] lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            <span className="max-[389px]:sr-only">{t({ zh: '選單', en: 'Menu' })}</span>
          </button>
        </div>
      </div>

      <div
        id="nav-menu"
        hidden={!open}
        className="mt-2 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-card bg-ios-card p-2 shadow-xl ring-1 ring-ios-sep lg:hidden"
      >
        {NAV_ITEMS.map((item) =>
          link(item.id, t(item.label), 'block rounded-[18px] px-4 py-3 text-[17px] font-medium'),
        )}
      </div>
    </nav>
  )
}

export default Navigation
