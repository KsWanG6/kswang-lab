/**
 * ResearchAreaFeature
 * Large research-area panel: tall parallax image beside the description, focus topics, and
 * representative publications. Layout alternates left/right on desktop.
 * All content is taken from the lab's own publication list.
 */
import React from 'react'
import { ParallaxImage, Reveal } from '../motion/primitives'
import { T, useLang } from '../../lib/i18n'

export interface RepresentativePaper {
  title: string
  venue: string
  year: number
  /** Optional note such as "Cover image" */
  note?: T
  /** DOI (without the https://doi.org/ prefix) */
  doi?: string
}

export interface ResearchAreaFeatureProps {
  index: number
  title: string
  description: string
  image: string
  topics: string[]
  papers: RepresentativePaper[]
  /** Tailwind background class for the accent bar and index badge */
  accent: string
  /** Anchor id, so thrust cards can scroll here */
  id?: string
  /** The question this area asks, in one sentence */
  question?: string
  /** Future thrusts that grow out of this area */
  leadsTo?: { stage: string; title: string; accent: string }[]
}

const ResearchAreaFeature: React.FC<ResearchAreaFeatureProps> = ({
  index,
  title,
  description,
  image,
  topics,
  papers,
  accent,
  id,
  question,
  leadsTo,
}) => {
  const { t } = useLang()
  const flip = index % 2 === 1
  return (
    <div id={id} className="scroll-mt-28">
    <Reveal margin="0%" y={28} className="overflow-hidden rounded-card bg-ios-card">
      <div className="grid md:grid-cols-2">
        <ParallaxImage
          src={image}
          alt={title}
          frameClassName={`h-64 md:h-auto md:min-h-[22rem] ${flip ? 'md:order-2' : ''}`}
          className="h-full w-full object-cover"
        />
        <div className="p-6 md:p-8">
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${accent} text-sm font-bold text-white`}
          >
            {index + 1}
          </span>
          <h3 className="mt-4 text-xl md:text-2xl font-semibold leading-snug text-ios-label">{title}</h3>
          {question ? <p className="mt-3 font-medium leading-relaxed text-ios-label">{question}</p> : null}
          <p className="mt-3 leading-relaxed text-ios-label2">{description}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {topics.map((tp) => (
              <span key={tp} className="rounded-full bg-ios-fill px-3 py-1 text-xs text-ios-label2">
                {tp}
              </span>
            ))}
          </div>

          <h4 className="mt-5 text-xs font-semibold uppercase tracking-[0.15em] text-ios-label2">
            {t({ zh: '代表論文', en: 'Representative publications' })}
          </h4>
          <ul className="mt-3 divide-y divide-ios-sep">
            {papers.slice(0, 3).map((p) => (
              <li key={p.title} className="py-3">
                <p className="text-sm font-medium leading-snug text-ios-label">
                  {p.doi ? (
                    <a
                      href={`https://doi.org/${p.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-ios-blue transition-colors"
                    >
                      {p.title}
                    </a>
                  ) : (
                    p.title
                  )}
                </p>
                <p className="mt-1 text-xs text-ios-label2">
                  {p.venue}, {p.year}
                  {p.note ? ` · ${t(p.note)}` : ''}
                </p>
              </li>
            ))}
          </ul>

          {leadsTo && leadsTo.length ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ios-sep pt-4">
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-ios-label2">{t({ zh: '延伸到', en: 'Leads to' })}</span>
              {leadsTo.map((tl) => (
                <button
                  key={tl.stage}
                  type="button"
                  onClick={() => document.getElementById('research-future')?.scrollIntoView({ behavior: 'smooth' })}
                  className={`rounded-full ${tl.accent} px-2.5 py-0.5 text-xs font-semibold text-white hover:opacity-80`}
                  title={tl.title}
                >
                  {tl.stage} ↑
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </Reveal>
    </div>
  )
}

export default ResearchAreaFeature
