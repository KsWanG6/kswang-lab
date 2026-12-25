/**
 * Building blocks for the Join Us page: recruiting status, topic cards, the panel that leads to the
 * contact form and a copy-email button. All content comes from data/recruitment.ts.
 * Every label follows the site language (lib/i18n).
 */
import React, { useId, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Copy, ExternalLink, Mail } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import { LAB_EMAIL } from './shared'
import { T, useLang } from '../../lib/i18n'
import {
  AUDIENCE_LABEL,
  GradTrackStatus,
  RecruitState,
  STATE_LABEL,
  Topic,
  TrackStatus,
  recruitment,
} from '../../data/recruitment'
import { thrusts } from '../../data/research'

/* ------------------------------------------------------------------ */
/* Writing to the lab                                                     */
/* ------------------------------------------------------------------ */

export type ApplyKind = 'undergrad' | 'graduate'

/** Address of the contact form with the kind of enquiry chosen and, if given, a topic or technology named */
export const contactAbout = (to: (path: string) => string, kind: ApplyKind | 'industry', about?: string) =>
  `${to('/contact')}?type=${kind}${about ? `&about=${about}` : ''}`

export const mailtoApply = (subject: string, body: string) =>
  `mailto:${LAB_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

/** Copies the lab email, for visitors who use webmail instead of a mail app */
export const CopyEmailButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(LAB_EMAIL)
    } catch {
      // Older browsers: fall back to a hidden textarea
      const el = document.createElement('textarea')
      el.value = LAB_EMAIL
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      el.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-semibold transition-opacity hover:opacity-70 ${className}`}
      aria-live="polite"
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? t({ zh: '已複製信箱', en: 'Copied' }) : t({ zh: '複製信箱', en: 'Copy email' })}
    </button>
  )
}

/** Scroll to an element on this page without changing the URL */
export const scrollToId = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

/** "Label: value" line, hidden when the value is empty */
export const InfoLine: React.FC<{ label: T; value: T | null | undefined }> = ({ label, value }) => {
  const { t } = useLang()
  return value ? (
    <div>
      <dt className="inline font-medium text-ios-label">
        {t(label)}
        {t({ zh: '：', en: ': ' })}
      </dt>
      <dd className="inline">{t(value)}</dd>
    </div>
  ) : null
}

/* ------------------------------------------------------------------ */
/* Recruiting status                                                   */
/* ------------------------------------------------------------------ */

const STATE_STYLE: Record<RecruitState, string> = {
  open: 'tag-green',
  inquire: 'tag-blue',
  paused: 'bg-ios-fill text-ios-label2',
}

export const StateBadge: React.FC<{ state: RecruitState }> = ({ state }) => {
  const { t } = useLang()
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${STATE_STYLE[state]}`}>
      {t(STATE_LABEL[state])}
    </span>
  )
}

const StatusCard: React.FC<{
  s: TrackStatus
  /** More InfoLines */
  extra?: React.ReactNode
  /** Shown under the lines */
  link?: React.ReactNode
}> = ({ s, extra, link }) => {
  const { t } = useLang()
  return (
    <div className="h-full rounded-card bg-ios-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="t-card text-ios-label">{t(s.label)}</h3>
        <StateBadge state={s.state} />
      </div>
      <div className="mt-3 space-y-1.5 text-sm text-ios-label2">
        {s.start || extra ? (
          <dl className="space-y-1.5">
            <InfoLine label={{ zh: '預計開始', en: 'Start' }} value={s.start} />
            {extra}
          </dl>
        ) : null}
        {s.note ? <p>{t(s.note)}</p> : null}
        {!s.start && !s.note && !extra ? (
          <p>
            {t({
              zh: '名額與開始時間會在面談時說明，可配合學期安排。',
              en: 'Openings and start dates are discussed at the interview and can follow the semester calendar.',
            })}
          </p>
        ) : null}
        {link}
      </div>
    </div>
  )
}

const GradExtra: React.FC<{ s: GradTrackStatus; funding?: T | null }> = ({ s, funding }) => (
  <>
    <InfoLine label={{ zh: '入學方式', en: 'Admission' }} value={s.admission} />
    <InfoLine label={{ zh: '經驗期待', en: 'Experience' }} value={s.expectation} />
    <InfoLine label={{ zh: '計畫與經費', en: 'Projects & funding' }} value={funding} />
  </>
)

const AdmissionLink: React.FC<{ url: string | null }> = ({ url }) => {
  const { t } = useLang()
  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="mt-1 inline-flex items-center gap-1 text-ios-blue hover:opacity-70"
    >
      {t({ zh: '系所招生資訊', en: 'Department admissions' })} <ExternalLink className="h-3.5 w-3.5" />
    </a>
  ) : null
}

/** Status panel at the top of each track, with the two main entry points */
export const RecruitStatus: React.FC<{ kind: ApplyKind }> = ({ kind }) => {
  const { t } = useLang()
  const r = recruitment
  return (
    <Reveal className="rounded-card border border-ios-sep p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="t-card text-ios-label">{t({ zh: '本期招募', en: 'Recruiting this term' })}</h2>
        <p className="text-xs text-ios-label2">
          {t({ zh: '更新於', en: 'Updated' })} {r.updated}
        </p>
      </div>

      <div className={`mt-4 grid gap-4 ${kind === 'graduate' ? 'md:grid-cols-2' : ''}`}>
        {kind === 'undergrad' ? (
          <StatusCard
            s={r.undergrad}
            extra={
              r.undergrad.weeklyTime || r.undergrad.credit ? (
                <>
                  <InfoLine label={{ zh: '每週投入', en: 'Time per week' }} value={r.undergrad.weeklyTime} />
                  <InfoLine label={{ zh: '專題學分', en: 'Credit' }} value={r.undergrad.credit} />
                </>
              ) : undefined
            }
          />
        ) : (
          <>
            <StatusCard s={r.master} extra={<GradExtra s={r.master} />} link={<AdmissionLink url={r.master.admissionUrl} />} />
            <StatusCard
              s={r.phd}
              extra={<GradExtra s={r.phd} funding={r.phd.funding} />}
              link={<AdmissionLink url={r.phd.admissionUrl} />}
            />
          </>
        )}
      </div>

      {kind === 'graduate' ? (
        <p className="mt-4 text-sm text-ios-label2">
          {t(
            r.advisor ?? {
              zh: '正式指導教授的安排依系所規定，面談時會先向你說明。',
              en: 'Formal supervision follows the department’s rules; we explain the arrangement at the interview.',
            },
          )}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => scrollToId('join-topics')}
          className="inline-flex items-center gap-2 rounded-full bg-ios-blue px-5 py-2.5 font-semibold text-white hover:opacity-80"
        >
          {t({ zh: '看開放題目', en: 'Open topics' })} <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollToId('join-apply')}
          className="inline-flex items-center gap-2 rounded-full bg-ios-fill px-5 py-2.5 font-semibold text-ios-label hover:opacity-80"
        >
          <Mail className="h-4 w-4" /> {t({ zh: '聯絡申請', en: 'How to apply' })}
        </button>
      </div>
    </Reveal>
  )
}

/** Graduate applicants: contacting the advisor and formal admission are separate steps */
export const TwoSteps: React.FC = () => {
  const { t } = useLang()
  const steps = [
    {
      n: '1',
      title: { zh: '聯繫王冠勛博士', en: 'Contact Dr. Wang' },
      text: {
        zh: '報考前或錄取後來信，討論研究方向與可能的題目，也可以約時間參觀實驗室。這一步不影響正式招生結果。',
        en: 'Email before applying or after admission to discuss directions and possible topics, or to arrange a lab visit. This step does not affect the formal admission result.',
      },
    },
    {
      n: '2',
      title: { zh: '正式報考', en: 'Apply formally' },
      text: {
        zh: '透過系所的甄試或一般考試管道報名並錄取，才算正式入學。招生日程與資格以系所公告為準。',
        en: 'You are admitted only through the department’s recommendation-based or entrance-exam route. Dates and eligibility follow the department’s announcements.',
      },
    },
  ]
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {steps.map((s, i) => (
        <Reveal key={s.n} delay={i * 0.08} className="rounded-card bg-ios-card p-5">
          <span className="inline-flex h-8 w-8 items-center justify-center tag-blue rounded-full text-sm font-bold">
            {s.n}
          </span>
          <h3 className="mt-3 font-semibold text-ios-label">{t(s.title)}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ios-label2">{t(s.text)}</p>
        </Reveal>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Cards that open                                                     */
/* ------------------------------------------------------------------ */

/**
 * Card with a small picture beside its title, one action link, and further detail that opens
 * below. Cards are stacked in one column, so opening one never leaves a gap beside it.
 */
export const RowCard: React.FC<{
  /** For links to this card (/industry/#tech-…) */
  id: string
  image: string
  tags?: React.ReactNode
  title: string
  /** Always visible */
  children: React.ReactNode
  /** Label of the button that opens the detail */
  more: T
  detail: React.ReactNode
  action: { label: T; href: string }
}> = ({ id: cardId, image, tags, title, children, more, detail, action }) => {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <Reveal id={cardId} className="scroll-mt-28">
      <article className="grid grid-cols-[1fr_60px] gap-x-3 rounded-card bg-ios-card p-4 md:grid-cols-[208px_1fr] md:grid-rows-[auto_1fr] md:gap-x-7 md:p-6">
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className="order-2 h-[60px] w-full rounded-[14px] object-cover md:order-none md:row-span-2 md:h-[156px]"
        />
        <div className="self-center md:self-auto">
          {tags ? <div className="mb-2 flex flex-wrap items-center gap-1.5">{tags}</div> : null}
          <h3 className="t-card text-ios-label">{title}</h3>
        </div>
        <div className="order-3 col-span-2 mt-2.5 md:order-none md:col-span-1 md:mt-2">
          {children}
          <div className="-mb-2 mt-1 flex flex-wrap items-center gap-x-6 text-sm font-semibold text-ios-blue">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen(!open)}
              className="inline-flex items-center gap-1 py-2.5 hover:opacity-70"
            >
              {t(more)}
              <span className="sr-only">{t({ zh: `：${title}`, en: `: ${title}` })}</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
              />
            </button>
            <a href={action.href} className="inline-flex items-center gap-1.5 py-2.5 hover:opacity-70">
              <Mail aria-hidden="true" className="h-4 w-4" /> {t(action.label)}
              <span className="sr-only">{t({ zh: `：${title}`, en: `: ${title}` })}</span>
            </a>
          </div>
          <div id={id} hidden={!open} className="mt-3 border-t border-ios-sep pt-4">
            {detail}
          </div>
        </div>
      </article>
    </Reveal>
  )
}

/** Term with its text below, inside a <dl> */
export const Term: React.FC<{ label: T; children: React.ReactNode }> = ({ label, children }) => {
  const { t } = useLang()
  return (
    <div>
      <dt className="font-semibold text-ios-label">{t(label)}</dt>
      <dd className="text-ios-label2">{children}</dd>
    </div>
  )
}

/** Row of small grey labels */
export const Chips: React.FC<{ items: T[] }> = ({ items }) => {
  const { t } = useLang()
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5">
      {items.map((s) => (
        <span key={t(s)} className="rounded-full bg-ios-fill px-2.5 py-0.5 text-xs text-ios-label2">
          {t(s)}
        </span>
      ))}
    </span>
  )
}

export const PaperLink: React.FC<{ paper: { label: string; doi: string } }> = ({ paper }) => (
  <a
    href={`https://doi.org/${paper.doi}`}
    target="_blank"
    rel="noreferrer"
    className="flex items-start gap-1 text-ios-blue hover:opacity-70"
  >
    {paper.label}
    <ExternalLink aria-hidden="true" className="mt-1 h-3.5 w-3.5 flex-shrink-0" />
  </a>
)

/* ------------------------------------------------------------------ */
/* Topics                                                              */
/* ------------------------------------------------------------------ */

/** The question, the work and the skills of a topic */
const TopicFacts: React.FC<{ topic: Topic }> = ({ topic: tp }) => {
  const { t } = useLang()
  return (
    <>
      <Term label={{ zh: '研究問題', en: 'Question' }}>{t(tp.question)}</Term>
      <Term label={{ zh: '你會做什麼', en: 'What you will do' }}>{t(tp.tasks)}</Term>
      <Term label={{ zh: '你會學到', en: 'Skills you will learn' }}>
        <Chips items={tp.skills} />
      </Term>
      {tp.paper ? (
        <Term label={tp.paper.related ? { zh: '相關已發表研究', en: 'Related published work' } : { zh: '論文', en: 'Paper' }}>
          <PaperLink paper={tp.paper} />
        </Term>
      ) : null}
    </>
  )
}

/** An open topic, with everything visible */
export const TopicCard: React.FC<{ topic: Topic; kind: ApplyKind; i: number }> = ({ topic: tp, kind, i }) => {
  const { t, to } = useLang()
  const thrust = thrusts.find((th) => th.topics.includes(tp.id))
  return (
    <Reveal id={`topic-${tp.id}`} delay={(i % 2) * 0.08} className="h-full scroll-mt-28">
      <article className="flex h-full flex-col overflow-hidden rounded-card bg-ios-card">
        <img src={tp.image} alt="" loading="lazy" decoding="async" className="h-32 w-full object-cover md:h-44" />
        <div className="flex flex-1 flex-col p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag-green rounded-full px-2.5 py-0.5 text-xs font-semibold">
              {t({ zh: '本期開放', en: 'Open now' })}
            </span>
            {tp.audience.map((a) => (
              <span key={a} className="rounded-full bg-ios-fill px-2.5 py-0.5 text-xs text-ios-label2">
                {t(AUDIENCE_LABEL[a])}
              </span>
            ))}
          </div>
          <h3 className="t-card mt-3 text-ios-label">{t(tp.title)}</h3>
          <p className="mt-2 leading-relaxed text-ios-label">{t(tp.plain)}</p>
          <dl className="mt-4 space-y-3 border-t border-ios-sep pt-4 text-sm leading-relaxed">
            <TopicFacts topic={tp} />
          </dl>
          <div className="-mb-2 mt-auto flex flex-wrap items-center gap-x-6 pt-2 text-sm text-ios-blue">
            <a href={contactAbout(to, kind, tp.id)} className="inline-flex items-center gap-1.5 py-2.5 font-semibold hover:opacity-70">
              <Mail aria-hidden="true" className="h-4 w-4" /> {t({ zh: '寄信詢問這個題目', en: 'Ask about this topic' })}
            </a>
            {thrust ? (
              <a href={`${to('/research')}#thrust-${thrust.id}`} className="pb-2.5 pt-1 hover:opacity-70">
                {t(thrust.stage)}{t({ zh: '：', en: ': ' })}{t(thrust.field)} ›
              </a>
            ) : null}
          </div>
        </div>
      </article>
    </Reveal>
  )
}

/** A topic built on a published paper, with the detail closed at first */
export const PublishedTopic: React.FC<{ topic: Topic; kind: ApplyKind }> = ({ topic: tp, kind }) => {
  const { t, to } = useLang()
  return (
    <RowCard
      id={`topic-${tp.id}`}
      image={tp.image}
      title={t(tp.title)}
      more={{ zh: '題目內容', en: 'Details' }}
      detail={
        <dl className="space-y-3 text-sm leading-relaxed">
          <TopicFacts topic={tp} />
        </dl>
      }
      action={{ label: { zh: '寄信詢問', en: 'Ask about this' }, href: contactAbout(to, kind, tp.id) }}
    >
      <p className="text-sm leading-relaxed text-ios-label2 md:text-base">{t(tp.plain)}</p>
    </RowCard>
  )
}

/* ------------------------------------------------------------------ */
/* Application panel                                                   */
/* ------------------------------------------------------------------ */

/** Closing panel of a page: leads to the contact form, with the kind of enquiry already chosen */
export const WritePanel: React.FC<{
  id: string
  kind: ApplyKind | 'industry'
  title: T
  text: T
}> = ({ id, kind, title, text }) => {
  const { t, to } = useLang()
  return (
    <section id={id} className="scroll-mt-28">
      <Reveal className="rounded-card bg-ios-navy p-6 text-white md:p-10">
        <h2 className="t-section">{t(title)}</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-white/90">{t(text)}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={contactAbout(to, kind)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black transition-opacity hover:opacity-70"
          >
            <Mail className="h-4 w-4" /> {t({ zh: '寫信給我們', en: 'Write to us' })}
          </a>
          <CopyEmailButton className="bg-white/15 text-white ring-1 ring-inset ring-white/40" />
        </div>
        <p className="mt-3 text-sm text-white/80">{LAB_EMAIL}</p>
      </Reveal>
    </section>
  )
}
