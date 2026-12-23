/**
 * Scroll position per history entry: a new page starts at the top, and the browser's back and
 * forward buttons (or a reload) return to where the visitor was.
 *
 * The browser cannot do this itself here, because the next page only appears after the previous
 * one has faded out. So the position is set when the new page's content mounts: render
 * <PageShown /> inside the animated page wrapper.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'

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
  const { key, pathname } = useLocation()
  const type = useNavigationType()
  const id = `${key}:${pathname}`

  const positions = useRef<Record<string, number> | null>(null)
  positions.current ??= load()
  /** Always the latest navigation, for the content that mounts later */
  const nav = useRef({ id, type })
  nav.current = { id, type }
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
    // Same content under a new address (language or student track): the position carries over
    if (recording.current) positions.current![id] = window.scrollY
  }, [id, page])

  const onShown = useCallback((shown: string) => {
    const { id, type } = nav.current
    shownPage.current = shown
    recording.current = id
    window.scrollTo({ top: type === 'POP' ? (positions.current![id] ?? 0) : 0, behavior: 'instant' })
  }, [])

  return onShown
}

/** Tells useScrollMemory that a page's content is now in the document */
export const PageShown: React.FC<{ page: string; onShown: (page: string) => void }> = ({ page, onShown }) => {
  useLayoutEffect(() => onShown(page), [page, onShown])
  return null
}
