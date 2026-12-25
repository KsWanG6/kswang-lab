/**
 * Page shell: navigation, the page the URL points to, and the footer.
 * Every section has its own URL (e.g. /research, /join/graduate, /en/research), so pages can be
 * shared, bookmarked, reloaded and reached with the browser's back button.
 * Section ids may carry a sub-target, e.g. 'join:graduate' opens the Join Us page on the graduate track.
 */
import React, { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import Navigation from '../components/Navigation'
import Hero from '../components/Hero'
import ContentSection from '../components/ContentSection'
import Footer from '../components/Footer'
import LangSuggestion from '../components/LangSuggestion'
import NotFound from '../components/NotFound'
import ContactPage from '../components/contact/ContactPage'
import PrivacyPage from '../components/site/PrivacyPage'
import JoinSection from '../components/audience/JoinSection'
import IndustrySection from '../components/audience/IndustrySection'
import SearchPage from '../components/search/SearchPage'
import { PageShown, useScrollMemory } from '../hooks/use-scroll-memory'
import { JoinTrack, SECTION_TITLES, pageOfPath, pathInLang, sectionPath, stripBase, withSlash } from '../lib/sections'
import { useLang } from '../lib/i18n'

const NOT_FOUND_TITLE = { zh: '找不到頁面 · KSWang Lab', en: 'Page not found · KSWang Lab' }

const Home: React.FC = () => {
  const reduce = useReducedMotion()
  const { t, lang } = useLang()
  const navigate = useNavigate()
  const { pathname, search, hash } = useLocation()

  // The URL is the single source of truth for which page is shown
  const page = pageOfPath(pathname)
  const currentSection = page?.section ?? 'notfound'
  const joinTrack: JoinTrack = page?.track ?? 'undergrad'
  const onShown = useScrollMemory(currentSection)

  // Tab title follows the page and the language
  useEffect(() => {
    document.title = t(SECTION_TITLES[currentSection] ?? NOT_FOUND_TITLE)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSection, lang])

  // After moving to another page, the Tab key and screen readers continue from its content
  const main = useRef<HTMLElement>(null)
  const lastSection = useRef(currentSection)
  useEffect(() => {
    if (lastSection.current === currentSection) return
    lastSection.current = currentSection
    main.current?.focus({ preventScroll: true })
  }, [currentSection])

  // In-site links (<a href="/kswang-lab/research">) switch pages without a full reload. For a link
  // to a part of a page (/research/#area-sers), useScrollMemory scrolls there once it is shown.
  // Modified clicks (new tab/window), downloads and links to other sites behave normally.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || a.target || a.hasAttribute('download')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      const path = withSlash(stripBase(url.pathname))
      if (!pageOfPath(path)) return // e.g. an image or file in assets/
      e.preventDefault()
      const same = path === withSlash(pathname) && url.search === search
      if (same && !url.hash) window.scrollTo({ top: 0, behavior: 'smooth' })
      else navigate(path + url.search + url.hash, { replace: same && url.hash === hash })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [navigate, pathname, search, hash])

  /** Switch section; 'join:<track>' also selects the student track */
  const handleNavigation = (target: string) => {
    const path = pathInLang(sectionPath(target), lang)
    if (path === withSlash(pathname)) window.scrollTo({ top: 0, behavior: 'smooth' })
    else navigate(path)
  }

  /** Switching the student track updates the URL without adding a history entry */
  const setJoinTrack = (track: JoinTrack) =>
    navigate(pathInLang(sectionPath(`join:${track}`), lang), { replace: true })

  return (
    <div className="relative min-h-screen bg-ios-grouped">
      {/* First stop of the Tab key: past the menu, straight to the content */}
      <button
        type="button"
        onClick={() => {
          main.current?.focus({ preventScroll: true })
          main.current?.scrollIntoView({ block: 'start' })
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ios-blue focus:px-5 focus:py-3 focus:font-semibold focus:text-white"
      >
        {t({ zh: '跳到主要內容', en: 'Skip to content' })}
      </button>
      <Navigation onNavigate={handleNavigation} currentSection={currentSection} />
      <LangSuggestion />

      <main ref={main} tabIndex={-1} className={`outline-none ${currentSection === 'home' ? '' : 'pt-28'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSection}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <PageShown page={currentSection} onShown={onShown} />
            {currentSection === 'home' && <Hero />}
            {currentSection === 'join' && <JoinSection track={joinTrack} onTrackChange={setJoinTrack} />}
            {currentSection === 'industry' && <IndustrySection />}
            {currentSection === 'contact' && <ContactPage />}
            {currentSection === 'privacy' && <PrivacyPage />}
            {currentSection === 'search' && <SearchPage />}
            {currentSection === 'notfound' && <NotFound />}
            <ContentSection currentSection={currentSection} />
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer home={currentSection === 'home'} />
    </div>
  )
}

export default Home
