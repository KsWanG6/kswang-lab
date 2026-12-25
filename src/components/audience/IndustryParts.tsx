/**
 * Building blocks for the Industry page: collaboration status, industry filter, technology
 * cards and patent list. All content comes from data/industry.ts.
 * Every label follows the site language (lib/i18n).
 */
import React from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import { LAB_EMAIL } from './shared'
import { Chips, InfoLine, PaperLink, RowCard, Term, contactAbout, scrollToId } from './JoinParts'
import { Lang, useLang } from '../../lib/i18n'
import {
  INDUSTRY_LABEL,
  INDUSTRY_STATE_LABEL,
  Industry,
  IndustryState,
  MATURITY_LABEL,
  Maturity,
  Technology,
  industryPatents,
  industryStatus,
} from '../../data/industry'
import { thrusts } from '../../data/research'

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

const STATE_STYLE: Record<IndustryState, string> = {
  open: 'tag-green',
  limited: 'tag-amber',
  paused: 'bg-ios-fill text-ios-label2',
}

export const IndustryStatusPanel: React.FC = () => {
  const { t } = useLang()
  const s = industryStatus
  const hasLines = s.responseTime || s.capacity || s.contractor
  return (
    <Reveal className="rounded-card border border-ios-sep p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="t-card text-ios-label">{t({ zh: '合作洽詢', en: 'Collaboration inquiries' })}</h2>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATE_STYLE[s.state]}`}>
            {t(INDUSTRY_STATE_LABEL[s.state])}
          </span>
        </div>
        <p className="text-xs text-ios-label2">
          {t({ zh: '更新於', en: 'Updated' })} {s.updated}
        </p>
      </div>
      {hasLines ? (
        <dl className="mt-3 space-y-1.5 text-sm text-ios-label2">
          <InfoLine label={{ zh: '回覆時間', en: 'Response time' }} value={s.responseTime} />
          <InfoLine label={{ zh: '本期量能', en: 'Capacity' }} value={s.capacity} />
          <InfoLine label={{ zh: '簽約單位', en: 'Contracting party' }} value={s.contractor} />
        </dl>
      ) : (
        <p className="mt-3 text-sm text-ios-label2">
          {t({
            zh: '來信簡述需求即可，不需事先準備完整規格；需要保密的內容可在簽署 NDA 後再討論。',
            en: 'A short description of your need is enough — no full specification required. Confidential details can wait until an NDA is signed.',
          })}
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => scrollToId('industry-tech')}
          className="inline-flex items-center gap-2 rounded-full bg-ios-blue px-5 py-2.5 font-semibold text-white hover:opacity-80"
        >
          {t({ zh: '看技術項目', en: 'Technologies' })} <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollToId('industry-contact')}
          className="inline-flex items-center gap-2 rounded-full bg-ios-fill px-5 py-2.5 font-semibold text-ios-label hover:opacity-80"
        >
          <Mail className="h-4 w-4" /> {t({ zh: '洽詢合作', en: 'Contact us' })}
        </button>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* Filter chips                                                        */
/* ------------------------------------------------------------------ */

export const FilterChips: React.FC<{
  options: readonly Industry[]
  value: Industry | null
  onChange: (v: Industry | null) => void
  counts: Partial<Record<Industry, number>>
}> = ({ options, value, onChange, counts }) => {
  const { t } = useLang()
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={t({ zh: '依產業篩選', en: 'Filter by industry' })}>
      {[null, ...options].map((o) => {
        const active = value === o
        return (
          <button
            key={o ?? 'all'}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              active ? 'bg-ios-label text-ios-card' : 'bg-ios-fill text-ios-label2 hover:text-ios-label'
            }`}
          >
            {o ? t(INDUSTRY_LABEL[o]) : t({ zh: '全部', en: 'All' })}
            {o ? <span className="ml-1 font-normal">{counts[o] ?? 0}</span> : null}
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Technology card                                                     */
/* ------------------------------------------------------------------ */

const MATURITY_STYLE: Record<Maturity, string> = {
  patented: 'tag-amber',
  published: 'tag-blue',
  developing: 'tag-violet',
}

export const TechCard: React.FC<{ tech: Technology }> = ({ tech: tc }) => {
  const { t, to } = useLang()
  const title = t(tc.title)
  const related = thrusts.filter((th) => th.tech === tc.id)
  return (
    <RowCard
      id={`tech-${tc.id}`}
      image={tc.image}
      title={title}
      tags={
        <>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${MATURITY_STYLE[tc.maturity]}`}>
            {t(MATURITY_LABEL[tc.maturity])}
          </span>
          {tc.industries.map((x) => (
            <span key={x} className="rounded-full bg-ios-fill px-2.5 py-0.5 text-xs text-ios-label2">
              {t(INDUSTRY_LABEL[x])}
            </span>
          ))}
        </>
      }
      more={
        tc.papers.length
          ? { zh: '合作項目與成果', en: 'Offers and results' }
          : { zh: '可以合作的項目', en: 'What we can offer' }
      }
      detail={
        <dl className="space-y-3 text-sm leading-relaxed">
          <div className="md:hidden">
            <Term label={{ zh: '我們的做法', en: 'Our approach' }}>{t(tc.approach)}</Term>
          </div>
          <Term label={{ zh: '可以合作的項目', en: 'What we can offer' }}>
            <Chips items={tc.offers} />
          </Term>
          {tc.detail ? <Term label={{ zh: '技術細節', en: 'Technical detail' }}>{t(tc.detail)}</Term> : null}
          {tc.papers.length ? (
            <Term label={{ zh: '已發表成果', en: 'Published results' }}>
              {tc.papers.map((p) => (
                <PaperLink key={p.doi} paper={p} />
              ))}
            </Term>
          ) : null}
          {tc.patents?.length ? (
            <Term label={{ zh: '中華民國專利', en: 'Taiwan patents' }}>{tc.patents.join(t({ zh: '、', en: ', ' }))}</Term>
          ) : null}
          {related.length ? (
            <Term label={{ zh: '未來研究', en: 'Future research' }}>
              {related.map((th) => (
                <a key={th.id} href={`${to('/research')}#thrust-${th.id}`} className="mr-4 text-ios-blue hover:opacity-70">
                  {t(th.stage)} ›
                </a>
              ))}
            </Term>
          ) : null}
        </dl>
      }
      action={{
        label: { zh: '洽詢這項技術', en: 'Ask about this' },
        href: contactAbout(to, 'industry', tc.id),
      }}
    >
      <dl className="grid gap-x-7 gap-y-2 text-sm leading-relaxed md:grid-cols-2">
        {[
          { label: { zh: '你可能遇到的問題', en: 'The problem' }, text: tc.problem, show: '' },
          { label: { zh: '我們的做法', en: 'Our approach' }, text: tc.approach, show: 'max-md:hidden' },
        ].map(({ label, text, show }) => (
          // On phones the label starts the first line, and the approach is in the part that opens
          <div key={label.en} className={`[text-wrap:pretty] ${show}`}>
            <dt className="inline font-semibold text-ios-label md:block">
              {t(label)}
              <span className="md:hidden">{t({ zh: '：', en: ': ' })}</span>
            </dt>
            <dd className="inline text-ios-label2 md:block">{t(text)}</dd>
          </div>
        ))}
      </dl>
    </RowCard>
  )
}

/* ------------------------------------------------------------------ */
/* Patents                                                             */
/* ------------------------------------------------------------------ */

export const PatentList: React.FC = () => {
  const { t } = useLang()
  return (
    <Reveal className="rounded-card bg-ios-card">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium text-ios-label md:px-6 [&::-webkit-details-marker]:hidden">
          {t({ zh: '看專利名稱與證書號', en: 'Patent titles and numbers' })}
          <span aria-hidden="true" className="text-xl leading-none text-ios-label3 transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="divide-y divide-ios-sep border-t border-ios-sep">
          {industryPatents.map((p) => (
            <div
              key={p.no}
              className="flex flex-wrap items-baseline justify-between gap-x-4 px-5 py-3.5 md:flex-nowrap md:px-6 md:py-4"
            >
              <span className="w-28 flex-shrink-0 text-sm font-semibold tabular-nums text-ios-label">{p.no}</span>
              <span className="order-last w-full text-sm leading-relaxed text-ios-label2 md:order-none md:w-auto md:flex-1">
                {t(p.title)}
              </span>
              <span className="text-xs tabular-nums text-ios-label2">{p.year}</span>
            </div>
          ))}
        </div>
      </details>
    </Reveal>
  )
}
