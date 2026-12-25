/**
 * Shared building blocks for the audience pages (undergraduates, graduate students, industry).
 * Keeps the same visual language as the rest of the site: white surfaces, one blue and rounded corners.
 */
import React from 'react'
import type { LucideIcon } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import { T, useLang } from '../../lib/i18n'

/** Lab contact email used by every call-to-action on the audience pages */
export const LAB_EMAIL = 'kuansyunwang@gmail.com'

/** Page wrapper with a bilingual heading */
export const AudiencePage: React.FC<{
  title: T
  lead: T
  children: React.ReactNode
}> = ({ title, lead, children }) => {
  const { t } = useLang()
  return (
  <div>
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="max-w-5xl mx-auto">
        <Reveal y={20}>
        <h1 className="t-page-title">{t(title)}</h1>
        <p className="t-lead mt-4 max-w-3xl text-ios-label2">{t(lead)}</p>
        </Reveal>
        <div className="mt-10 space-y-11 md:space-y-14">{children}</div>
      </div>
    </div>
  </div>
  )
}

/** Sub-section heading inside an audience page */
export const Block: React.FC<{ title: T; note?: T; children: React.ReactNode }> = ({
  title,
  note,
  children,
}) => {
  const { t } = useLang()
  return (
  <section>
    <Reveal>
      <h2 className="t-section text-ios-label">{t(title)}</h2>
      {note ? <p className="mt-2 text-ios-label2">{t(note)}</p> : null}
    </Reveal>
    <div className="mt-6">{children}</div>
  </section>
  )
}

/** Icon + title + text card */
export const FeatureCard: React.FC<{
  icon: LucideIcon
  title: T
  text: T
  tags?: T[]
  /** Position in its grid; staggers the entrance */
  i?: number
}> = ({ icon: Icon, title, text, tags, i = 0 }) => {
  const { t } = useLang()
  return (
  <Reveal delay={(i % 4) * 0.09} className="h-full">
  <div className="h-full rounded-card border border-transparent bg-ios-card p-6 transition-shadow hover:shadow-md">
    <span
      className="tag-blue inline-flex h-10 w-10 items-center justify-center rounded-[12px]"
    >
      <Icon className="h-5 w-5" />
    </span>
    <h3 className="t-card mt-4 text-ios-label">{t(title)}</h3>
    <p className="mt-2 text-sm leading-relaxed text-ios-label2">{t(text)}</p>
    {tags && tags.length > 0 ? (
      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={t(tag)} className="rounded-full bg-ios-fill px-2.5 py-0.5 text-xs text-ios-label2">
            {t(tag)}
          </span>
        ))}
      </div>
    ) : null}
  </div>
  </Reveal>
  )
}

/** Numbered process steps */
export const Steps: React.FC<{ steps: { title: T; text: T }[] }> = ({ steps }) => {
  const { t } = useLang()
  return (
  <ol className="grid gap-3 md:gap-4 md:grid-cols-2 lg:grid-cols-4">
    {steps.map((s, i) => (
      <li key={t(s.title)} className="list-none">
      <Reveal delay={i * 0.09} className="relative flex h-full gap-4 rounded-card bg-ios-card p-4 border border-transparent md:block md:p-5">
        <span
          className="tag-blue inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold"
        >
          {i + 1}
        </span>
        <div>
        <h3 className="mt-0.5 font-semibold text-ios-label md:mt-3">{t(s.title)}</h3>
        <p className="mt-1 text-sm leading-relaxed text-ios-label2">{t(s.text)}</p>
        </div>
      </Reveal>
      </li>
    ))}
  </ol>
  )
}

/** Simple FAQ list using native <details> so it works without extra state */
export const Faq: React.FC<{ items: { q: T; a: T }[] }> = ({ items }) => {
  const { t } = useLang()
  return (
  <Reveal className="divide-y divide-ios-sep rounded-card border border-transparent bg-ios-card">
    {items.map((it) => (
      <details key={t(it.q)} className="group px-5 py-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ios-label">
          {t(it.q)}
          <span aria-hidden="true" className="text-ios-label3 transition-transform group-open:rotate-45 text-xl leading-none">+</span>
        </summary>
        <p className="mt-3 text-sm leading-relaxed text-ios-label2">{t(it.a)}</p>
      </details>
    ))}
  </Reveal>
  )
}
