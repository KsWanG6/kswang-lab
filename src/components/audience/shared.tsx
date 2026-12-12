/**
 * Shared building blocks for the audience pages (undergraduates, graduate students, industry).
 * Keeps the same visual language as the rest of the site: white surfaces, soft borders,
 * gradient accents and rounded corners.
 */
import React from 'react'
import type { LucideIcon } from 'lucide-react'
import { Reveal, ScrollZoom } from '../motion/primitives'
import { T, useLang } from '../../lib/i18n'

/** Lab contact email used by every call-to-action on the audience pages */
export const LAB_EMAIL = 'kuansyunwang@gmail.com'

/** Build a mailto link with a prefilled subject so inquiries are easy to sort */
export const mailtoWithSubject = (subject: string) =>
  `mailto:${LAB_EMAIL}?subject=${encodeURIComponent(subject)}`

/** Page wrapper with a bilingual heading */
export const AudiencePage: React.FC<{
  eyebrow: T
  title: T
  lead: T
  accent: string
  children: React.ReactNode
}> = ({ eyebrow, title, lead, accent, children }) => {
  const { t } = useLang()
  return (
  <div>
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="max-w-5xl mx-auto">
        <Reveal y={20}>
        <p className="text-xs font-semibold tracking-[0.2em] text-ios-label2 uppercase">{t(eyebrow)}</p>
        <div className="mt-2 flex items-center gap-3">
          <span className={`inline-block h-8 w-1.5 rounded-full ${accent}`} aria-hidden="true" />
          <h2 className="t-large-title">{t(title)}</h2>
        </div>
        <p className="mt-4 text-ios-label2 leading-relaxed max-w-3xl">{t(lead)}</p>
        </Reveal>
        <div className="mt-10 space-y-14">{children}</div>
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
      <h3 className="text-2xl font-semibold text-ios-label">{t(title)}</h3>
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
  tint?: string
  /** Position in its grid; staggers the entrance */
  i?: number
}> = ({ icon: Icon, title, text, tags, tint = 'bg-ios-blue', i = 0 }) => {
  const { t } = useLang()
  return (
  <Reveal delay={(i % 4) * 0.09} className="h-full">
  <div className="h-full rounded-card border border-transparent bg-ios-card p-6 transition-shadow hover:shadow-md">
    <span
      className={`inline-flex h-10 w-10 items-center justify-center rounded-[12px] ${tint} text-white shadow`}
    >
      <Icon className="h-5 w-5" />
    </span>
    <h4 className="mt-4 text-lg font-semibold text-ios-label">{t(title)}</h4>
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
export const Steps: React.FC<{ steps: { title: T; text: T }[]; accent?: string }> = ({
  steps,
  accent = 'bg-ios-blue',
}) => {
  const { t } = useLang()
  return (
  <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
    {steps.map((s, i) => (
      <li key={t(s.title)} className="list-none">
      <Reveal delay={i * 0.09} className="relative h-full rounded-card bg-ios-card p-5 border border-transparent">
        <span
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${accent} text-sm font-bold text-white`}
        >
          {i + 1}
        </span>
        <h4 className="mt-3 font-semibold text-ios-label">{t(s.title)}</h4>
        <p className="mt-1 text-sm leading-relaxed text-ios-label2">{t(s.text)}</p>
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
          <span className="text-ios-label3 transition-transform group-open:rotate-45 text-xl leading-none">+</span>
        </summary>
        <p className="mt-3 text-sm leading-relaxed text-ios-label2">{t(it.a)}</p>
      </details>
    ))}
  </Reveal>
  )
}

/** Closing call-to-action panel */
export const CallToAction: React.FC<{
  title: string
  text: string
  subject: string
  button: string
  accent: string
}> = ({ title, text, subject, button, accent }) => (
  <ScrollZoom from={0.88}>
  <div className={`rounded-card ${accent} p-8 md:p-10 text-white`}>
    <h3 className="text-2xl font-bold">{title}</h3>
    <p className="mt-3 max-w-2xl text-white/90 leading-relaxed">{text}</p>
    <a
      href={mailtoWithSubject(subject)}
      className="mt-6 inline-flex items-center rounded-full bg-white px-6 py-3 font-semibold text-black hover:opacity-70 transition-colors"
    >
      {button}
    </a>
    <p className="mt-3 text-sm text-white/80">或直接寄信至 {LAB_EMAIL}</p>
  </div>
  </ScrollZoom>
)
