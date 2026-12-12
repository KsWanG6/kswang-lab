/**
 * Building blocks for the Industry page: collaboration status, industry filter, technology
 * cards, patent list and the prefilled inquiry email. All content comes from data/industry.ts.
 * Every label follows the site language (lib/i18n).
 */
import React from 'react'
import { ArrowRight, Award, ExternalLink, Mail } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import { LAB_EMAIL } from './shared'
import { CopyEmailButton, InfoLine, mailtoApply, scrollToId } from './JoinParts'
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
import { to } from '../../lib/sections'

/* ------------------------------------------------------------------ */
/* Email                                                               */
/* ------------------------------------------------------------------ */

export function inquiryBody(lang: Lang, tech?: string): string {
  if (lang === 'en') {
    return [
      'Dear Dr. Wang,',
      '',
      `I am ___ (company / department / title). ${tech ? `We are interested in “${tech}”.` : 'We would like to discuss a collaboration.'}`,
      '',
      '- Product or process background:',
      '- Problem we want to solve:',
      '- Preferred collaboration: joint project / consulting / sample analysis / licensing / other',
      '- Timeline:',
      '- NDA needed first: yes / no',
      '',
      'Phone:',
      '',
      'Best regards,',
      '___',
    ].join('\n')
  }
  return [
    '王老師您好：',
    '',
    `我是＿＿＿（公司名稱／部門／職稱），${tech ? `對「${tech}」有興趣。` : '想洽詢產學合作。'}`,
    '',
    '・產品或製程背景：',
    '・想解決的問題：',
    '・希望的合作方式：產學合作計畫／技術諮詢／樣品分析／專利授權／其他',
    '・預計時程：',
    '・是否需先簽署保密協議（NDA）：是／否',
    '',
    '聯絡電話：',
    '',
    '謝謝！',
    '＿＿＿ 敬上',
  ].join('\n')
}

export const inquirySubject = (lang: Lang, tech?: string) =>
  lang === 'en'
    ? `[Industry collaboration] ${tech ? `${tech} / ` : ''}Company`
    : `【產學合作洽詢】${tech ? `${tech}／` : ''}公司名稱`

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

const STATE_STYLE: Record<IndustryState, string> = {
  open: 'bg-ios-green text-white',
  limited: 'bg-ios-orange text-white',
  paused: 'bg-ios-fill text-ios-label2',
}

export const IndustryStatusPanel: React.FC = () => {
  const { t } = useLang()
  const s = industryStatus
  const hasLines = s.responseTime || s.capacity || s.contractor
  return (
    <Reveal className="rounded-card border border-ios-sep p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-semibold text-ios-label">{t({ zh: '合作洽詢', en: 'Collaboration inquiries' })}</h3>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATE_STYLE[s.state]}`}>
            {t(INDUSTRY_STATE_LABEL[s.state])}
          </span>
        </div>
        <p className="text-xs text-ios-label2">
          {t({ zh: '更新於', en: 'Updated' })} {s.updated}
        </p>
      </div>
      <dl className="mt-3 space-y-1.5 text-sm text-ios-label2">
        {hasLines ? (
          <>
            <InfoLine label={{ zh: '回覆時間', en: 'Response time' }} value={s.responseTime} />
            <InfoLine label={{ zh: '本期量能', en: 'Capacity' }} value={s.capacity} />
            <InfoLine label={{ zh: '簽約單位', en: 'Contracting party' }} value={s.contractor} />
          </>
        ) : (
          <dd>
            {t({
              zh: '來信簡述需求即可，不需事先準備完整規格；需要保密的內容可在簽署 NDA 後再討論。',
              en: 'A short description of your need is enough — no full specification required. Confidential details can wait until an NDA is signed.',
            })}
          </dd>
        )}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => scrollToId('industry-tech')}
          className="inline-flex items-center gap-2 rounded-full bg-ios-pink px-5 py-2.5 font-semibold text-white hover:opacity-80"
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
            {o ? <span className="ml-1 opacity-60">{counts[o] ?? 0}</span> : null}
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
  patented: 'bg-ios-orange text-white',
  published: 'bg-ios-blue text-white',
  developing: 'bg-ios-purple text-white',
}

export const TechCard: React.FC<{ tech: Technology; i: number }> = ({ tech: tc, i }) => {
  const { t, lang } = useLang()
  const title = t(tc.title)
  return (
    <Reveal delay={(i % 2) * 0.08} className="h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-card bg-ios-card">
        <img src={tc.image} alt="" loading="lazy" decoding="async" className="h-40 w-full object-cover" />
        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${MATURITY_STYLE[tc.maturity]}`}>
              {t(MATURITY_LABEL[tc.maturity])}
            </span>
            {tc.industries.map((x) => (
              <span key={x} className="rounded-full bg-ios-fill px-2.5 py-0.5 text-xs text-ios-label2">
                {t(INDUSTRY_LABEL[x])}
              </span>
            ))}
          </div>
          <h4 className="mt-3 text-lg font-semibold leading-snug text-ios-label">{title}</h4>
          {tc.thrust ? (
            <a href={to('/research')} className="mt-1 text-xs text-ios-blue hover:opacity-70">
              {t({ zh: '未來研究', en: 'Future research · ' })}
              {t(tc.thrust)} ›
            </a>
          ) : null}

          <dl className="mt-4 space-y-3 text-sm leading-relaxed">
            <div>
              <dt className="font-semibold text-ios-label">{t({ zh: '你可能遇到的問題', en: 'The problem' })}</dt>
              <dd className="text-ios-label2">{t(tc.problem)}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ios-label">{t({ zh: '我們的做法', en: 'Our approach' })}</dt>
              <dd className="text-ios-label2">{t(tc.approach)}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ios-label">{t({ zh: '可以合作的項目', en: 'What we can offer' })}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {tc.offers.map((o) => (
                  <span key={t(o)} className="rounded-full bg-ios-fill px-2.5 py-0.5 text-xs text-ios-label2">
                    {t(o)}
                  </span>
                ))}
              </dd>
            </div>
            {tc.papers.length || tc.patents?.length ? (
              <div>
                <dt className="font-semibold text-ios-label">{t({ zh: '已驗證成果', en: 'Evidence' })}</dt>
                <dd className="mt-1 space-y-1">
                  {tc.papers.map((p) => (
                    <a
                      key={p.doi}
                      href={`https://doi.org/${p.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-start gap-1 text-ios-blue hover:opacity-70"
                    >
                      {p.label}
                      <ExternalLink className="mt-1 h-3.5 w-3.5 flex-shrink-0" />
                    </a>
                  ))}
                  {tc.patents?.length ? (
                    <p className="flex items-center gap-1 text-ios-label2">
                      <Award className="h-3.5 w-3.5 flex-shrink-0 text-ios-orange" />
                      {t({ zh: '中華民國專利 ', en: 'Taiwan patent ' })}
                      {tc.patents.join(t({ zh: '、', en: ', ' }))}
                    </p>
                  ) : null}
                </dd>
              </div>
            ) : null}
          </dl>

          <a
            href={mailtoApply(inquirySubject(lang, title), inquiryBody(lang, title))}
            className="mt-auto inline-flex items-center gap-2 self-start pt-5 text-sm font-semibold text-ios-pink hover:opacity-70"
          >
            <Mail className="h-4 w-4" /> {t({ zh: '洽詢這項技術', en: 'Ask about this technology' })}
          </a>
        </div>
      </article>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* Patents                                                             */
/* ------------------------------------------------------------------ */

export const PatentList: React.FC = () => {
  const { t } = useLang()
  return (
    <Reveal className="divide-y divide-ios-sep rounded-card bg-ios-card">
      {industryPatents.map((p) => (
        <div key={p.no} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:gap-4">
          <span className="w-28 flex-shrink-0 font-mono text-sm font-semibold text-ios-label">{p.no}</span>
          <span className="flex-1 text-sm leading-relaxed text-ios-label2">{t(p.title)}</span>
          <span className="text-xs text-ios-label2">{p.year}</span>
        </div>
      ))}
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* Inquiry panel                                                       */
/* ------------------------------------------------------------------ */

export const InquiryPanel: React.FC = () => {
  const { t, lang } = useLang()
  const subject = inquirySubject(lang)
  const body = inquiryBody(lang)
  return (
    <section id="industry-contact" className="scroll-mt-28">
      <Reveal className="rounded-card bg-ios-pink p-8 text-white md:p-10">
        <h3 className="text-2xl font-bold">{t({ zh: '有合作想法？', en: 'Have a collaboration in mind?' })}</h3>
        <p className="mt-3 max-w-2xl leading-relaxed text-white/90">
          {t({
            zh: '信件範本已列好要說明的項目：產品背景、想解決的問題、合作方式與時程。簡單寫幾句就好，我們了解後會安排會議討論。',
            en: 'The email template lists what helps: product background, the problem, the kind of collaboration and timing. A few lines are enough — we will follow up with a meeting.',
          })}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={mailtoApply(subject, body)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black transition-opacity hover:opacity-70"
          >
            <Mail className="h-4 w-4" /> {t({ zh: '用信件範本寄信', en: 'Email with template' })}
          </a>
          <CopyEmailButton className="bg-white/15 text-white ring-1 ring-inset ring-white/40" />
        </div>
        <p className="mt-3 text-sm text-white/80">
          {t({ zh: '收件信箱：', en: 'Email: ' })}
          {LAB_EMAIL}
        </p>
        <details className="mt-6 rounded-[14px] bg-black/15 p-4">
          <summary className="cursor-pointer text-sm font-semibold">
            {t({ zh: '使用網頁信箱？展開信件範本自行複製', en: 'Using webmail? Show the template to copy' })}
          </summary>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-white/90">
            {`${t({ zh: '主旨：', en: 'Subject: ' })}${subject}\n\n${body}`}
          </pre>
        </details>
      </Reveal>
    </section>
  )
}
