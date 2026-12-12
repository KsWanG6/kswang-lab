/**
 * Building blocks for the Research page: in-page jump links, thrust cards that show where
 * each future direction comes from and who can join it, and the "get involved" panel.
 * All content comes from data/research.ts.
 */
import React from 'react'
import { ArrowRight, Building2, ExternalLink, GraduationCap, Mail, Users } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import ChemText from '../typography/ChemText'
import { LAB_EMAIL } from '../audience/shared'
import { CopyEmailButton, mailtoApply, scrollToId } from '../audience/JoinParts'
import { THRUST_STATE_LABEL, Thrust, ThrustState, areas, Paper } from '../../data/research'
import { T, useLang } from '../../lib/i18n'
import { to } from '../../lib/sections'

/* ------------------------------------------------------------------ */
/* Jump links                                                          */
/* ------------------------------------------------------------------ */

export const JumpLinks: React.FC<{ items: { id: string; label: T }[] }> = ({ items }) => {
  const { t } = useLang()
  return (
  <Reveal className="mb-12 flex flex-wrap gap-2">
    {items.map((it) => (
      <button
        key={it.id}
        type="button"
        onClick={() => scrollToId(it.id)}
        className="rounded-full bg-ios-fill px-4 py-2 text-sm font-medium text-ios-label hover:opacity-70"
      >
        {t(it.label)}
      </button>
    ))}
  </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

export const PaperLink: React.FC<{ p: Paper }> = ({ p }) => (
  <a
    href={`https://doi.org/${p.doi}`}
    target="_blank"
    rel="noreferrer"
    className="flex items-start gap-1 text-sm text-ios-blue hover:opacity-70"
  >
    <span>
      <ChemText text={p.title} /> <span className="text-ios-label2">· {p.venue}, {p.year}</span>
    </span>
    <ExternalLink className="mt-1 h-3.5 w-3.5 flex-shrink-0" />
  </a>
)

const STATE_STYLE: Record<ThrustState, string> = {
  planned: 'bg-ios-fill text-ios-label2',
  active: 'bg-ios-green text-white',
  results: 'bg-ios-blue text-white',
}

const Line: React.FC<{ label: T; value: T | null }> = ({ label, value }) => {
  const { t } = useLang()
  return value ? (
    <div>
      <dt className="inline font-semibold text-ios-label">
        {t(label)}
        {t({ zh: '：', en: ': ' })}
      </dt>
      <dd className="inline text-ios-label2">{t(value)}</dd>
    </div>
  ) : null
}

/* ------------------------------------------------------------------ */
/* Thrust card                                                         */
/* ------------------------------------------------------------------ */

export const ThrustCard: React.FC<{ t: Thrust; i: number }> = ({ t: th, i }) => {
  const { t } = useLang()
  const flip = i % 2 === 1
  const roots = areas.filter((a) => th.buildsOn.includes(a.id))
  return (
    <Reveal delay={0.04} y={24} className="overflow-hidden rounded-card bg-ios-card">
      <article className="grid md:grid-cols-5">
        <img
          src={th.image}
          alt=""
          loading="lazy"
          decoding="async"
          className={`h-48 w-full object-cover md:col-span-2 md:h-full ${flip ? 'md:order-2' : ''}`}
        />
        <div className="p-6 md:col-span-3 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full ${th.accent} px-3 py-1 text-xs font-bold text-white`}>{t(th.stage)}</span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATE_STYLE[th.state]}`}>
              {t(THRUST_STATE_LABEL[th.state])}
            </span>
            <span className="text-xs uppercase tracking-[0.15em] text-ios-label2">{t(th.field)}</span>
          </div>
          <h4 className="mt-4 text-xl font-semibold leading-snug text-ios-label md:text-2xl">{t(th.title)}</h4>

          <dl className="mt-4 space-y-4 text-sm leading-relaxed">
            <div>
              <dt className="font-semibold text-ios-label">{t({ zh: '研究問題', en: 'Question' })}</dt>
              <dd className="text-ios-label2">
                <ChemText text={t(th.question)} />
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ios-label">{t({ zh: '研究方法', en: 'Approach' })}</dt>
              <dd className="text-ios-label2">
                <ChemText text={t(th.approach)} />
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ios-label">{t({ zh: '量化目標', en: 'Targets' })}</dt>
              <dd>
                <ul className="mt-1 grid gap-1.5 sm:grid-cols-2">
                  {th.milestones.map((m) => (
                    <li key={t(m)} className="flex gap-2 text-ios-label2">
                      <span className={`mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full ${th.accent}`} aria-hidden="true" />
                      <span>
                        <ChemText text={t(m)} />
                      </span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ios-label">{t({ zh: '延伸自', en: 'Builds on' })}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {roots.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => scrollToId(`area-${a.id}`)}
                    className="rounded-full bg-ios-fill px-2.5 py-0.5 text-xs text-ios-label2 hover:text-ios-label"
                  >
                    {t(a.short)} ↓
                  </button>
                ))}
              </dd>
              <dd className="mt-2 space-y-1">
                {th.priorWork.map((p) => (
                  <PaperLink key={p.doi} p={p} />
                ))}
              </dd>
            </div>
            <Line label={{ zh: '目前進度', en: 'Progress' }} value={th.progress} />
            <Line label={{ zh: '經費', en: 'Funding' }} value={th.funding} />
            <Line label={{ zh: '合作單位', en: 'Partners' }} value={th.partners} />
          </dl>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-ios-sep pt-4 text-sm font-semibold">
            {th.studentTopics > 0 ? (
              <a href={to('/join/graduate')} className="inline-flex items-center gap-1.5 text-ios-blue hover:opacity-70">
                <GraduationCap className="h-4 w-4" />
                {t({
                  zh: `${th.studentTopics} 個開放學生題目`,
                  en: `${th.studentTopics} open student topic${th.studentTopics > 1 ? 's' : ''}`,
                })}{' '}
                ›
              </a>
            ) : null}
            {th.industry ? (
              <a href={to('/industry')} className="inline-flex items-center gap-1.5 text-ios-pink hover:opacity-70">
                <Building2 className="h-4 w-4" />
                {t({ zh: '產學共同開發', en: 'Industry co-development' })} ›
              </a>
            ) : null}
          </div>
        </div>
      </article>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* Get involved                                                        */
/* ------------------------------------------------------------------ */

const collabBody: T = {
  en: [
    'Dear Dr. Wang,',
    '',
    'I am ___ (name, position, institution). I am interested in collaborating on ___ (thrust / research area).',
    '',
    '- What I / my group work on:',
    '- What we could bring (samples, methods, instruments, funding):',
    '- What we hope to do together:',
    '- Timeline:',
    '',
    'Best regards,',
    '___',
  ].join('\n'),
  zh: [
    '王老師您好：',
    '',
    '我是＿＿＿（姓名／職稱／單位），想在＿＿＿（研究主軸／領域）上與您合作。',
    '',
    '・我／我們團隊的研究方向：',
    '・我們能提供的資源（樣品、方法、儀器、經費）：',
    '・希望一起完成的事：',
    '・預計時程：',
    '',
    '敬祝 研安',
    '＿＿＿ 敬上',
  ].join('\n'),
}

export const GetInvolved: React.FC = () => {
  const { t } = useLang()
  const entries: { icon: typeof GraduationCap; title: T; text: T; href: string; tint: string }[] = [
    {
      icon: GraduationCap,
      title: { zh: '大學部專題', en: 'Undergraduate projects' },
      text: { zh: '從主軸一延伸的小題目開始。', en: 'Start with a small topic drawn from Thrust 1.' },
      href: to('/join/undergrad'),
      tint: 'bg-ios-blue',
    },
    {
      icon: Users,
      title: { zh: '碩士與博士班', en: 'Master’s & PhD' },
      text: { zh: '三個主軸都有開放題目。', en: 'Open topics across all three thrusts.' },
      href: to('/join/graduate'),
      tint: 'bg-ios-purple',
    },
    {
      icon: Building2,
      title: { zh: '產業合作', en: 'Industry' },
      text: { zh: '專利技術、樣品測試與共同開發。', en: 'Patented technologies, testing and co-development.' },
      href: to('/industry'),
      tint: 'bg-ios-pink',
    },
  ]
  return (
    <section id="research-involved" className="scroll-mt-28">
      <Reveal>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-ios-blue">
          {t({ zh: '參與方式', en: 'Get involved' })}
        </p>
        <h3 className="mt-2 text-2xl font-bold tracking-tight text-ios-label md:text-3xl">
          {t({ zh: '一起研究這些問題', en: 'Work on these questions with us' })}
        </h3>
      </Reveal>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {entries.map((e, i) => (
          <Reveal key={e.href} delay={i * 0.08} className="h-full">
            <a href={e.href} className="group flex h-full flex-col rounded-card bg-ios-card p-5 transition-shadow hover:shadow-md">
              <span className={`inline-flex h-10 w-10 items-center justify-center rounded-[12px] ${e.tint} text-white`}>
                <e.icon className="h-5 w-5" />
              </span>
              <h4 className="mt-4 font-semibold text-ios-label">{t(e.title)}</h4>
              <p className="mt-1 flex-1 text-sm text-ios-label2">{t(e.text)}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-ios-blue">
                {t({ zh: '了解更多', en: 'Learn more' })}{' '}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-6 rounded-card bg-ios-blue p-8 text-white md:p-10">
        <h4 className="text-2xl font-bold">{t({ zh: '學術合作', en: 'Academic collaboration' })}</h4>
        <p className="mt-3 max-w-2xl leading-relaxed text-white/90">
          {t({
            zh: '臨床樣品、互補的分析技術、理論與模擬，或共同提案都歡迎——信件範本列出了能幫我們快速回覆的資訊。',
            en: 'Clinical samples, complementary characterization, theory and simulation, or a shared proposal — the email template lists what helps us reply quickly.',
          })}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={mailtoApply(
              t({ zh: '【研究合作】姓名／單位', en: '[Research collaboration] Name / Institution' }),
              t(collabBody),
            )}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black transition-opacity hover:opacity-70"
          >
            <Mail className="h-4 w-4" /> {t({ zh: '用信件範本寄信', en: 'Email with template' })}
          </a>
          <CopyEmailButton className="bg-white/15 text-white ring-1 ring-inset ring-white/40" />
        </div>
        <p className="mt-3 text-sm text-white/80">{LAB_EMAIL}</p>
      </Reveal>
    </section>
  )
}
