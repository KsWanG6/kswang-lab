/**
 * Scroll position per history entry: a new page starts at the top, and the browser's back and
 * forward buttons (or a reload) return to where the visitor was.
 *
 * The browser cannot do this itself here, because the next page only appears after the previous
 * one has faded out. So the position is set when the new page's content mounts: render
 * <PageShown /> inside the animated page wrapper.
 *
 * An address with a #part (/research/#area-sers) opens at that part, on a direct load as well.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { glideToHash, scrollToHash, stopScrolling } from '../lib/scroll-to-id'

const KEY = 'scroll-positions'

function load(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

/** @param page id of the page the current URL shows; changing it swaps the content */
export function useScrollMemory(page: string) {
  const { key, pathname, hash } = useLocation()
  const type = useNavigationType()
  const id = `${key}:${pathname}${hash}`

  const positions = useRef<Record<string, number> | null>(null)
  if (!positions.current) {
    positions.current = load()
    // An address opened anew starts at its top or #part; only reloads and the back button return
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (entry?.type === 'navigate') delete positions.current[id]
  }
  /** Always the latest navigation, for the content that mounts later */
  const nav = useRef({ id, type, hash, pathname })
  nav.current = { id, type, hash, pathname }
  /** Last navigation whose scroll position has been set, and its path */
  const settled = useRef({ id: '', pathname })
  /** Page whose content is on screen, and the history entry its scroll position belongs to */
  const shownPage = useRef<string | null>(null)
  const recording = useRef<string | null>(null)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const record = () => {
      if (recording.current) positions.current![recording.current] = window.scrollY
    }
    const store = () => {
      try {
        sessionStorage.setItem(KEY, JSON.stringify(positions.current))
      } catch {
        /* storage unavailable: positions last until the tab reloads */
      }
    }
    window.addEventListener('scroll', record, { passive: true })
    window.addEventListener('pagehide', store)
    return () => {
      window.removeEventListener('scroll', record)
      window.removeEventListener('pagehide', store)
    }
  }, [])

  // Between leaving a page and showing the next one, scroll events belong to neither
  useLayoutEffect(() => {
    recording.current = page === shownPage.current ? id : null
    if (!recording.current) return
    if (settled.current.id !== id) {
      stopScrolling()
      const samePath = settled.current.pathname === pathname
      const saved = positions.current![id]
      if (type === 'POP') {
        if (saved !== undefined) window.scrollTo({ top: saved, behavior: 'instant' })
      } else if (hash) (samePath ? glideToHash : scrollToHash)(hash)
      else if (type === 'PUSH' && !samePath) window.scrollTo({ top: 0, behavior: 'instant' })
      // Otherwise the same content has a new address (language, student track): the position carries over
    }
    settled.current = { id, pathname }
    positions.current![id] = window.scrollY
  }, [id, page, type, pathname, hash])

  const onShown = useCallback((shown: string) => {
    const { id, type, hash, pathname } = nav.current
    shownPage.current = shown
    recording.current = id
    settled.current = { id, pathname }
    stopScrolling()
    const saved = type === 'POP' ? positions.current![id] : undefined
    window.scrollTo({ top: saved ?? 0, behavior: 'instant' })
    if (hash && saved === undefined) scrollToHash(hash)
  }, [])

  return onShown
}

/** Tells useScrollMemory that a page's content is now in the document */
export const PageShown: React.FC<{ page: string; onShown: (page: string) => void }> = ({ page, onShown }) => {
  useLayoutEffect(() => onShown(page), [page, onShown])
  return null
}
