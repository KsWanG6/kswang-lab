/**
 * SectionHeader component
 * The page heading with an optional description.
 */
import React from 'react'
import { Reveal } from './motion/primitives'

/** Props for SectionHeader: title and optional subtitle */
export interface SectionHeaderProps {
  /** Main title of the section */
  title: string
  /** Optional subtitle under the title */
  subtitle?: string
  /** Additional className for wrapper customization */
  className?: string
}

/**
 * SectionHeader
 * Renders a title and optional subtitle.
 */
const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  className = '',
}) => {
  return (
    <Reveal y={24} className={`mb-8 ${className}`}>
      <h1 className="t-page-title">{title}</h1>
      {subtitle ? (
        <p className="t-lead mt-4 max-w-3xl text-ios-label2">{subtitle}</p>
      ) : null}
    </Reveal>
  )
}

export default SectionHeader
