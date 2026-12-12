/**
 * SectionHeader component
 * Provides a consistent section heading with an accent and optional description.
 */
import React from 'react'
import { Reveal } from './motion/primitives'

/** Props for SectionHeader: title, optional subtitle, and accent color */
export interface SectionHeaderProps {
  /** Main title of the section */
  title: string
  /** Optional subtitle under the title */
  subtitle?: string
  /** Tailwind color class for the accent bar (e.g., 'bg-ios-blue') */
  accentGradient?: string
  /** Additional className for wrapper customization */
  className?: string
}

/**
 * SectionHeader
 * Renders a title with a gradient accent bar and optional subtitle.
 */
const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  accentGradient = 'bg-ios-blue',
  className = '',
}) => {
  return (
    <Reveal y={24} className={`mb-8 ${className}`}>
      <div className="flex items-center gap-3">
        <span
          className={`inline-block h-6 w-1 rounded-full ${accentGradient}`}
          aria-hidden="true"
        />
        <h2 className="t-large-title">{title}</h2>
      </div>
      {subtitle ? (
        <p className="mt-3 text-ios-label2 leading-relaxed">{subtitle}</p>
      ) : null}
    </Reveal>
  )
}

export default SectionHeader
