/**
 * Compact glassmorphism navigation bar with responsive behavior and active glow underline
 * - Mobile-first: single row, no horizontal scroll or scrollbar; sizes shrink to fit
 * - Active indicator: thin glowing underline that transitions under the active tab
 * - Fix: prevent initial flicker-left by delaying indicator until measurement is ready and re-measuring on fonts/load/resize.
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/use-theme'
import { sectionPath, to } from '../lib/sections'
import { useLang } from '../lib/i18n'

/**
 * Props for Navigation
 * - onNavigate: callback to switch section
 * - currentSection: current active section id
 */
interface NavigationProps {
  /** Callback to switch section */
  onNavigate: (section: string) => void
  /** Active section id */
  currentSection: string
}

/** Navigation item shape */
interface NavItem {
  /** Section id for routing inside the page */
  id: string
  /** Display label */
  label: string
}

/** Position and size for the active underline indicator */
interface IndicatorState {
  /** Left offset relative to the scrolling container */
  left: number
  /** Width equal to the active button width */
  width: number
}

/**
 * Navigation
 * Renders a compact glassmorphism navbar with responsive layout and an active glowing underline.
 * Mobile: single row, no horizontal scroll; sizes are tuned to fit 320px devices.
 * Fixes the "underline jumps to far-left on refresh" by:
 * - Hiding indicator until a valid measurement is available
 * - Re-measuring after fonts/load/resize and on the next animation frame
 */
const Navigation: React.FC<NavigationProps> = ({ onNavigate, currentSection }) => {
  const { theme, toggle } = useTheme()
  const { lang, toggle: toggleLang, t } = useLang()
  /** Navigation items */
  const navItems: NavItem[] = [
    { id: 'home', label: t({ zh: '首頁', en: 'Home' }) },
    { id: 'people', label: t({ zh: '成員', en: 'Group' }) },
    { id: 'research', label: t({ zh: '研究', en: 'Research' }) },
    { id: 'publications', label: t({ zh: '發表', en: 'Publications' }) },
    { id: 'join', label: t({ zh: '加入我們', en: 'Join Us' }) },
    { id: 'industry', label: t({ zh: '產學合作', en: 'Industry' }) },
    { id: 'contact', label: t({ zh: '聯絡', en: 'Contact' }) },
  ]

  /** Refs for measurement: container and each button */
  const containerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Record<string, HTMLElement | null>>({})

  /** Active indicator position and size */
  const [indicator, setIndicator] = useState<IndicatorState>({ left: 0, width: 0 })
  /** Whether we have a valid measurement; used to avoid initial flicker-left */
  const [ready, setReady] = useState(false)

  /** Which sides of the link row have more items to scroll to; those edges fade out */
  const [more, setMore] = useState({ left: false, right: false })
  const updateFade = () => {
    const el = containerRef.current
    if (!el) return
    const left = el.scrollLeft > 1
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setMore((m) => (m.left === left && m.right === right ? m : { left, right }))
  }
  const fade =
    more.left || more.right
      ? `linear-gradient(to right, ${more.left ? 'transparent, #000 2rem' : '#000, #000 2rem'}, ${
          more.right ? '#000 calc(100% - 2rem), transparent' : '#000 calc(100% - 2rem), #000'
        })`
      : undefined

  /**
   * Compute and update the underline indicator position/size
   * - Measure active button bounding rect against the container
   * - Avoid updating when not measurable; mark ready when width > 0
   */
  const updateIndicator = () => {
    const container = containerRef.current
    const activeBtn = itemRefs.current[currentSection]
    if (!container || !activeBtn) return

    const cRect = container.getBoundingClientRect()
    const aRect = activeBtn.getBoundingClientRect()
    const left = aRect.left - cRect.left + container.scrollLeft
    const width = aRect.width

    if (width > 0) {
      setIndicator({ left, width })
      setReady(true)
    }
  }

  /**
   * Recalculate indicator when currentSection changes
   * - Use layout effect for immediate measurement after DOM updates
   * - Also schedule a next-frame re-measure to handle font/layout settling
   */
  useLayoutEffect(() => {
    updateIndicator()
    // Keep for accessibility parity; no horizontal scroll, but harmless.
    itemRefs.current[currentSection]?.scrollIntoView({
      behavior: 'auto',
      inline: 'center',
      block: 'nearest',
    })
    updateFade()

    const raf = requestAnimationFrame(() => updateIndicator())
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSection, lang])

  /**
   * Bind resize and load/font events to keep indicator accurate
   * - window resize
   * - window load
   * - document.fonts.ready (if supported)
   * - ResizeObserver on container (handles width changes from breakpoints)
   */
  useEffect(() => {
    const onResize = () => {
      updateIndicator()
      updateFade()
    }
    const onLoad = () => updateIndicator()

    window.addEventListener('resize', onResize)
    window.addEventListener('load', onLoad)

    // Fonts ready (some browsers)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fontsReady: Promise<unknown> | undefined = (document as any).fonts?.ready
    let cancelled = false
    if (fontsReady) {
      fontsReady.then(() => {
        if (!cancelled) onResize()
      })
    }

    // ResizeObserver for container
    let ro: ResizeObserver | undefined
    if (containerRef.current && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize)
      ro.observe(containerRef.current)
    }

    // Initial async re-measure in case of late layout
    const raf = requestAnimationFrame(() => updateIndicator())

    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onLoad)
      cancelled = true
      if (ro) ro.disconnect()
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <nav
      className="fixed top-3 sm:top-5 md:top-6 left-1/2 -translate-x-1/2 z-50 px-2 sm:px-0"
      role="navigation"
      aria-label={t({ zh: '主要導覽', en: 'Primary' })}
    >
      {/* Glassmorphism capsule: mobile takes near full width, no horizontal scroll */}
      <div
        className="glass relative rounded-full w-[calc(100vw-1.5rem)] sm:w-auto sm:max-w-[calc(100vw-2rem)]"
      >
        {/* Links scroll horizontally (hidden scrollbar) when they exceed the width;
            the language and theme buttons stay pinned at the right so they are always reachable */}
        <div className="relative flex items-center pr-2 sm:pr-3">
          <div
            ref={containerRef}
            onScroll={updateFade}
            style={{ maskImage: fade, WebkitMaskImage: fade }}
            className="relative flex min-w-0 flex-1 items-center justify-start gap-1 py-2 pl-2 pr-1 sm:gap-1.5 sm:py-2.5 sm:pl-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={to(sectionPath(item.id))}
                ref={(el) => {
                  itemRefs.current[item.id] = el
                }}
                onClick={(e) => {
                  // Plain clicks stay in-app; Cmd/Ctrl/middle-click open the page's own URL in a new tab
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                  e.preventDefault()
                  onNavigate(item.id)
                }}
                className={`px-3.5 py-2 text-[15px] sm:px-5 sm:py-2.5 sm:text-[17px] font-medium tracking-normal transition-all duration-300 rounded-full whitespace-nowrap ${
                  currentSection === item.id
                    ? 'bg-ios-blue text-white'
                    : 'text-ios-label hover:bg-ios-fill'
                }`}
                aria-current={currentSection === item.id ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex flex-shrink-0 items-center border-l border-ios-sep pl-1">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'zh' ? 'Switch to English' : '切換為中文'}
              title={lang === 'zh' ? 'English' : '中文'}
              className="ml-1 flex h-10 flex-shrink-0 items-center justify-center rounded-full px-3 text-[15px] font-semibold text-ios-label ring-1 ring-inset ring-ios-sep hover:bg-ios-fill sm:h-11 sm:text-[16px]"
            >
              {lang === 'zh' ? 'EN' : '中'}
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-label={theme === 'dark' ? t({ zh: '切換為淺色模式', en: 'Switch to light mode' }) : t({ zh: '切換為深色模式', en: 'Switch to dark mode' })}
              className="ml-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-ios-label hover:bg-ios-fill sm:h-11 sm:w-11"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navigation
