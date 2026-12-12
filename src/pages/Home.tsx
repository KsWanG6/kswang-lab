/**
 * Home page component for the KSWang Lab website
 * Main entry point with academic-style layout and floating navigation.
 * Every section has its own URL (e.g. /research, /join/graduate), so pages can be
 * shared, bookmarked, reloaded and reached with the browser's back button.
 * Section ids may carry a sub-target, e.g. 'join:graduate' opens the Join Us page on the graduate track.
 */
import React, { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import Navigation from '../components/Navigation'
import Hero from '../components/Hero'
import ContentSection from '../components/ContentSection'
import Footer from '../components/Footer'
import JoinSection, { JoinTrack } from '../components/audience/JoinSection'
import IndustrySection from '../components/audience/IndustrySection'
import { BASE, SECTION_TITLES, sectionPath, withSlash } from '../lib/sections'
import { useLang } from '../lib/i18n'


const Home: React.FC = () => {
  const reduce = useReducedMotion()
  const { t, lang } = useLang()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // The URL is the single source of truth for which page is shown
  const [first, second] = pathname.split('/').filter(Boolean)
  const currentSection = first && first in SECTION_TITLES ? first : 'home'
  const joinTrack: JoinTrack = second === 'graduate' ? 'graduate' : 'undergrad'

  // Unknown paths fall back to the home page with a clean URL
  useEffect(() => {
    if (first && !(first in SECTION_TITLES)) navigate('/', { replace: true })
  }, [first, navigate])

  // New page (click, back/forward or a shared link): set the tab title and start at the top
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [currentSection])

  // Tab title follows the page and the language
  useEffect(() => {
    document.title = t(SECTION_TITLES[currentSection])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSection, lang])

  // In-site links (<a href="/kswang-lab/research">) switch pages without a full reload.
  // Modified clicks (new tab/window), downloads and links to other sites behave normally.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || a.target || a.hasAttribute('download')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || url.hash) return
      const path = withSlash(BASE && url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) || '/' : url.pathname)
      const [section] = path.split('/').filter(Boolean)
      if (section && !(section in SECTION_TITLES)) return // e.g. an image or file in assets/
      e.preventDefault()
      if (path === withSlash(pathname)) window.scrollTo({ top: 0, behavior: 'smooth' })
      else navigate(path + url.search)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [navigate, pathname])

  /** Switch section; 'join:<track>' also selects the student track */
  const handleNavigation = (target: string) => {
    const path = sectionPath(target)
    if (path === withSlash(pathname)) window.scrollTo({ top: 0, behavior: 'smooth' })
    else navigate(path)
  }

  /** Switching the student track updates the URL without adding a history entry */
  const setJoinTrack = (t: JoinTrack) => navigate(sectionPath(`join:${t}`), { replace: true })

  return (
    <div className="min-h-screen bg-ios-grouped">
      <Navigation onNavigate={handleNavigation} currentSection={currentSection} />

      <div className={currentSection === 'home' ? '' : 'pt-28'}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSection}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
          {currentSection === 'home' && <Hero onNavigate={handleNavigation} />}
          {currentSection === 'join' && <JoinSection track={joinTrack} onTrackChange={setJoinTrack} />}
          {currentSection === 'industry' && <IndustrySection />}
          <ContentSection currentSection={currentSection} />
          </motion.div>
        </AnimatePresence>
      </div>

      <Footer />
    </div>
  )
}

export default Home
