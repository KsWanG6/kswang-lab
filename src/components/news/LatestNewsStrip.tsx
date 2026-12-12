/**
 * LatestNewsStrip
 * A compact, frosted-glass section to showcase the lab's latest updates on the Home page.
 * Updated to match the Navigation bar's glass background feel (blur 16px, saturate 170%, bg-white/20, border/inner highlight).
 */

import React from 'react'
import { Megaphone, CalendarDays } from 'lucide-react'
import { Button } from '../ui/button'
import { labNews, type NewsItem } from '../../data/news'

export type { NewsItem }

/** Props for LatestNewsStrip */
export interface LatestNewsStripProps {
  /** Optional list of news items; if omitted, defaults are used */
  items?: NewsItem[]
  /** Optional navigation handler to switch main sections */
  onNavigate?: (section: string) => void
}

/**
 * LatestNewsStrip component
 * Renders a frosted-glass card with recent updates and a "See all news" button.
 * Visual alignment: same background material as Navigation (glassmorphism parameters).
 */
const LatestNewsStrip: React.FC<LatestNewsStripProps> = ({ items, onNavigate }) => {
  // Real news lives in src/data/news.ts; the strip hides itself while that list is empty
  const data: NewsItem[] = items && items.length > 0 ? items : labNews
  if (data.length === 0) return null

  /** Handle "See all news" to switch main section if provided */
  const handleViewAll = () => {
    onNavigate?.('news')
  }

  return (
    // Add a bit of whitespace at the bottom while keeping same width (container)
    <section className="relative mb-8 sm:mb-12">
      {/* Match the same container width as the hero cards above */}
      <div className="container mx-auto px-4">
        {/* Glass wrapper aligned to Navigation's background feel */}
        <div
          className={[
            'relative rounded-card overflow-hidden',
            // Navigation-like glass material
            'bg-white/20 backdrop-saturate-150',
            // keep Tailwind fallback blur (will be overridden by inline filter for exact value)
            'backdrop-blur',
            // border + subtle depth
            'border border-white/40 shadow-xl',
          ].join(' ')}
          style={{
            // Match Navigation.tsx settings
            backdropFilter: 'blur(20px) saturate(1.8)',
            WebkitBackdropFilter: 'blur(20px) saturate(1.8)',
            boxShadow: 'var(--glass-shadow)',
          }}
          data-glass="true"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-4 px-5 sm:px-6 pt-5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ios-blue text-white shadow">
                <Megaphone className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-ios-label">Latest Updates</h3>
                <p className="text-xs sm:text-sm text-ios-label2">Recent highlights from our lab</p>
              </div>
            </div>

            {/* View all button (shadcn outline + bg-transparent) */}
            <Button
              variant="outline"
              className="bg-transparent h-9 px-3 sm:h-10 sm:px-4 text-sm border-white/40 text-ios-label hover:bg-white/40 hover:text-ios-label"
              onClick={handleViewAll}
            >
              See all news
            </Button>
          </div>

          {/* Items */}
          <div className="px-3 sm:px-4 pb-4 sm:pb-5">
            <ul className="divide-y divide-white/50">
              {data.map((item, idx) => (
                <li key={`${item.title}-${idx}`}>
                  <button
                    type="button"
                    onClick={handleViewAll}
                    className={[
                      'w-full text-left px-2 sm:px-3 py-3.5 sm:py-4 rounded-lg transition-colors',
                      // hover: slightly brighter + more frosted
                      'hover:bg-white/40 focus-visible:outline-none',
                      'focus-visible:ring-2 focus-visible:ring-ios-blue',
                      // subtle inner highlight on hover
                      'hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]',
                    ].join(' ')}
                    aria-label={`Open news: ${item.title}`}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      {/* Date pill */}
                      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/60 bg-white/75 px-2.5 py-1 text-xs text-ios-label2 shadow-sm">
                        <CalendarDays className="h-3.5 w-3.5 text-ios-label2" />
                        {item.date}
                      </span>

                      {/* Texts */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-base sm:text-[17px] font-medium text-ios-label">
                          {item.title}
                        </h4>
                        {item.description ? (
                          <p className="mt-1 text-sm text-ios-label2">{item.description}</p>
                        ) : null}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LatestNewsStrip
