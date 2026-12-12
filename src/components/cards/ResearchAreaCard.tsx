/**
 * ResearchAreaCard component
 * Displays a research theme card with image background and overlay text,
 * mimicking the style/interaction of Terrer Lab's "Research Themes".
 * Effects: grayscale-to-color, slight zoom, bottom text reveal, arrow badge.
 */

import React from 'react'
import { ArrowRight } from 'lucide-react'

/** Props for ResearchAreaCard */
export interface ResearchAreaCardProps {
  /** Card title */
  title: string
  /** Description text (revealed on hover/focus) */
  description: string
  /** Image URL */
  image: string
  /** Optional accent class (kept for compatibility, e.g., border-blue-200) */
  accentColor?: string
  /** Optional link to make the entire card clickable */
  href?: string
  /** Optional custom className */
  className?: string
  /** Optional click handler */
  onClick?: React.MouseEventHandler<HTMLDivElement>
}

/**
 * ResearchAreaCard
 * A media-overlay style card similar to Terrer Lab's research themes.
 * - Image: grayscale by default; color + slight zoom on hover/focus.
 * - Text: Title always visible; description fades in on hover/focus.
 * - Icon: Arrow badge slides in on hover/focus.
 * - A11y: keyboard focus styles mirror hover; card is focusable.
 */
const ResearchAreaCard: React.FC<ResearchAreaCardProps> = ({
  title,
  description,
  image,
  accentColor = '',
  href,
  className = '',
  onClick,
}) => {
  return (
    <div
      className={[
        'group relative overflow-hidden rounded-card',
        // base visuals
        'bg-gray-900 ring-1 ring-black/5',
        // interaction
        'transition-all duration-300 ease-out',
        'focus-within:ring-2 focus-within:ring-blue-500',
        'hover:shadow-lg',
        'active:scale-[0.98]',
        accentColor,
        className,
      ].join(' ')}
      role="button"
      tabIndex={0}
      onClick={onClick}
      aria-label={title}
    >
      {/* Image */}
      <img
        src={image}
        alt={title}
        className={[
          'h-48 w-full object-cover',
          'transition-all duration-700 ease-out',
          'scale-100 group-hover:scale-[1.06] group-focus-within:scale-[1.06]',
          'grayscale group-hover:grayscale-0 group-focus-within:grayscale-0',
          'will-change-transform',
        ].join(' ')}
      />

      {/* Dark gradient overlay for readability */}
      <div
        className={[
          'pointer-events-none absolute inset-0',
          'bg-gradient-to-t from-black/65 via-black/35 to-transparent',
          'transition-opacity duration-300',
          'group-hover:from-black/60 group-focus-within:from-black/60',
        ].join(' ')}
      />

      {/* Top-right arrow badge */}
      <div
        className={[
          'pointer-events-none absolute right-3 top-3',
          'h-9 w-9 rounded-full bg-white/90 text-ios-label',
          'flex items-center justify-center backdrop-blur',
          'opacity-0 translate-x-2 -translate-y-2',
          'transition-all duration-300',
          'group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0',
          'group-focus-within:opacity-100 group-focus-within:translate-x-0 group-focus-within:translate-y-0',
        ].join(' ')}
        aria-hidden="true"
      >
        <ArrowRight size={18} />
      </div>

      {/* Bottom content overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
        <div className="space-y-1">
          <h3 className="text-white text-lg font-semibold drop-shadow-sm">
            {title}
          </h3>
          <p
            className={[
              'text-gray-200/90 text-sm leading-relaxed',
              'opacity-0 translate-y-1',
              'transition-all duration-300',
              'group-hover:opacity-100 group-hover:translate-y-0',
              'group-focus-within:opacity-100 group-focus-within:translate-y-0',
            ].join(' ')}
          >
            {description}
          </p>
        </div>
      </div>

      {/* Full-card anchor when href provided */}
      {href ? (
        <a
          href={href}
          className="absolute inset-0"
          aria-label={title}
          // ensure external links are safe; no-op if same-origin
          rel="noopener noreferrer"
        />
      ) : null}

      {/* Focus outline for keyboard users */}
      <span className="pointer-events-none absolute inset-0 rounded-card focus-visible:outline-none group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-blue-500" />
    </div>
  )
}

export default ResearchAreaCard
