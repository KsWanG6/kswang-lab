/**
 * Building blocks for the People page: PI profile, member groups (with an empty state while
 * the team is forming), alumni, collaborators and open positions.
 * Content comes from data/people.ts; open positions reuse data/recruitment.ts.
 */
import React from 'react'
import { ArrowRight, Award, BookOpen, ExternalLink, FileText, GraduationCap, Mail, MapPin, UserPlus } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import { CopyEmailButton } from '../audience/JoinParts'
import { ROLE_LABEL, Role, Member, alumni, collaborators, members, pi } from '../../data/people'
import { RecruitState, STATE_LABEL, recruitment } from '../../data/recruitment'
import { thrusts } from '../../data/research'
import { T, useLang } from '../../lib/i18n'
import { to } from '../../lib/sections'

const SectionTitle: React.FC<{ eyebrow: T; title: T; note?: T }> = ({ eyebrow, title, note }) => {
  const { t } = useLang()
  return (
    <Reveal>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-ios-purple">{t(eyebrow)}</p>
      <h3 className="mt-2 text-2xl font-bold tracking-tight text-ios-label md:text-3xl">{t(title)}</h3>
      {note ? <p className="mt-2 max-w-3xl text-ios-label2">{t(note)}</p> : null}
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* PI profile                                                          */
/* ------------------------------------------------------------------ */

export const PIProfile: React.FC = () => {
  const { t } = useLang()
  const links = [
    pi.scholarUrl && { href: pi.scholarUrl, label: 'Google Scholar', icon: GraduationCap },
    pi.orcidUrl && { href: pi.orcidUrl, label: 'ORCID', icon: ExternalLink },
    pi.cvUrl && { href: pi.cvUrl, label: t({ zh: '履歷（PDF）', en: 'CV (PDF)' }), icon: FileText },
  ].filter(Boolean) as { href: string; label: string; icon: typeof GraduationCap }[]

  return (
    <Reveal className="overflow-hidden rounded-card bg-ios-card">
      <div className="p-6 md:p-8">
        <div className="flex flex-col items-start gap-6 sm:flex-row">
          <img
            src={pi.avatar}
            alt={`${pi.name} (${pi.nameZh})`}
            className="h-28 w-28 flex-shrink-0 rounded-full bg-white object-cover"
          />
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ios-label2">
              {t({ zh: '主持人', en: 'Principal Investigator' })}
            </p>
            <h4 className="mt-1 text-2xl font-semibold text-ios-label md:text-3xl">
              {pi.name} <span className="text-ios-label2">{pi.nameZh}</span>
            </h4>
            <ul className="mt-2 space-y-0.5 text-sm text-ios-label2">
              {pi.positions.map((p) => (
                <li key={t(p)}>{t(p)}</li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <a href={`mailto:${pi.email}`} className="inline-flex items-center gap-2 text-ios-blue hover:opacity-70">
                <Mail className="h-4 w-4" /> {pi.email}
              </a>
              {pi.office ? (
                <span className="inline-flex items-center gap-2 text-ios-label2">
                  <MapPin className="h-4 w-4" /> {t(pi.office)}
                </span>
              ) : null}
            </div>
            {links.length ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-ios-fill px-4 py-2 text-sm font-semibold text-ios-label hover:opacity-70"
                  >
                    <l.icon className="h-4 w-4" /> {l.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {pi.stats.map((s) => (
            <div key={s.value + t(s.label)} className="rounded-[14px] bg-ios-fill p-4 text-center">
              <p className="text-2xl font-extrabold text-ios-label">{s.value}</p>
              <p className="mt-0.5 text-xs text-ios-label2">{t(s.label)}</p>
            </div>
          ))}
        </div>

        <p className="mt-6 leading-relaxed text-ios-label2">{t(pi.bio)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {pi.interests.map((x) => (
            <span key={t(x)} className="rounded-full bg-ios-fill px-3 py-1 text-xs text-ios-label2">
              {t(x)}
            </span>
          ))}
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div>
            <h5 className="inline-flex items-center gap-2 font-semibold text-ios-label">
              <BookOpen className="h-4 w-4 text-ios-purple" /> {t({ zh: '學經歷', en: 'Education & positions' })}
            </h5>
            <ol className="mt-3 space-y-3 border-l border-ios-sep pl-4">
              {pi.timeline.map((tl) => (
                <li key={t(tl.years) + t(tl.role)} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-ios-purple" aria-hidden="true" />
                  <p className="text-xs text-ios-label2">{t(tl.years)}</p>
                  <p className="text-sm font-medium text-ios-label">{t(tl.role)}</p>
                  <p className="text-sm text-ios-label2">{t(tl.place)}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h5 className="inline-flex items-center gap-2 font-semibold text-ios-label">
              <Award className="h-4 w-4 text-ios-orange" /> {t({ zh: '重要獲獎', en: 'Selected honors' })}
            </h5>
            <ul className="mt-3 space-y-3">
              {pi.honors.map((h) => (
                <li key={t(h.text)} className="flex gap-3 text-sm">
                  <span className="w-16 flex-shrink-0 font-semibold text-ios-label">{h.year}</span>
                  <span className="leading-relaxed text-ios-label2">{t(h.text)}</span>
                </li>
              ))}
            </ul>
            <a href={to('/publications')} className="mt-3 inline-block text-sm text-ios-blue hover:opacity-70">
              {t({ zh: '所有專利、獲獎與論文', en: 'All patents, honors and papers' })} ›
            </a>
          </div>
        </div>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* Members                                                             */
/* ------------------------------------------------------------------ */

const ROLE_ORDER: Role[] = ['postdoc', 'phd', 'master', 'assistant', 'undergrad']

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const MemberCard: React.FC<{ m: Member & { next?: T }; i: number }> = ({ m, i }) => {
  const { t } = useLang()
  const thrust = thrusts.find((t) => t.id === m.thrust)
  return (
    <Reveal delay={(i % 3) * 0.06} className="h-full rounded-card bg-ios-card p-5">
      <div className="flex items-center gap-4">
        {m.photo ? (
          <img src={m.photo} alt={m.name} className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-ios-fill text-lg font-bold text-ios-label2">
            {initials(m.name)}
          </span>
        )}
        <div>
          <p className="font-semibold text-ios-label">
            {m.name} {m.nameZh ? <span className="text-ios-label2">{m.nameZh}</span> : null}
          </p>
          {m.since ? <p className="text-xs text-ios-label2">{t(m.since)}</p> : null}
        </div>
      </div>
      {m.project ? <p className="mt-3 text-sm leading-relaxed text-ios-label2">{t(m.project)}</p> : null}
      {m.next ? (
        <p className="mt-2 text-sm text-ios-label2">
          {t({ zh: '現職：', en: 'Now: ' })}
          {t(m.next)}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {thrust ? (
          <span className={`rounded-full ${thrust.accent} px-2.5 py-0.5 text-xs font-semibold text-white`}>{t(thrust.stage)}</span>
        ) : null}
        {m.email ? (
          <a href={`mailto:${m.email}`} className="text-xs text-ios-blue hover:opacity-70">
            {m.email}
          </a>
        ) : null}
      </div>
    </Reveal>
  )
}

export const Team: React.FC = () => {
  const { t } = useLang()
  return (
  <section id="people-team" className="scroll-mt-28">
    <SectionTitle eyebrow={{ zh: '團隊', en: 'Team' }} title={{ zh: '成員', en: 'Members' }} />
    {members.length ? (
      <div className="mt-6 space-y-8">
        {ROLE_ORDER.filter((r) => members.some((m) => m.role === r)).map((r) => (
          <div key={r}>
            <h4 className="mb-3 text-lg font-semibold text-ios-label">{t(ROLE_LABEL[r])}</h4>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {members
                .filter((m) => m.role === r)
                .map((m, i) => (
                  <MemberCard key={m.name} m={m} i={i} />
                ))}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <Reveal className="mt-6 flex flex-col items-start gap-4 rounded-card border border-dashed border-ios-sep p-6 sm:flex-row sm:items-center">
        <span className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-ios-purple text-white">
          <UserPlus className="h-6 w-6" />
        </span>
        <div className="flex-1">
          <p className="font-semibold text-ios-label">{t({ zh: '團隊籌組中', en: 'The team is forming' })}</p>
          <p className="mt-1 text-sm text-ios-label2">
            {t({
              zh: '實驗室正圍繞三個新的研究主軸組建第一批成員。創始成員能一起決定題目、儀器與實驗室的運作方式。',
              en: 'The lab is building its first group around three new research thrusts. Founding members help shape the projects, the instruments and the way the lab works.',
            })}
          </p>
        </div>
        <a
          href={to('/join/graduate')}
          className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-ios-blue hover:opacity-70"
        >
          {t({ zh: '看開放題目', en: 'See open topics' })} <ArrowRight className="h-4 w-4" />
        </a>
      </Reveal>
    )}
  </section>
  )
}

export const Alumni: React.FC = () =>
  alumni.length ? (
    <section>
      <SectionTitle eyebrow={{ zh: '畢業成員', en: 'Alumni' }} title={{ zh: '成員去向', en: 'Where our members went' }} />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {alumni.map((m, i) => (
          <MemberCard key={m.name} m={m} i={i} />
        ))}
      </div>
    </section>
  ) : null

export const Collaborators: React.FC = () => {
  const { t } = useLang()
  return collaborators.length ? (
    <section>
      <SectionTitle eyebrow={{ zh: '合作網絡', en: 'Network' }} title={{ zh: '合作者', en: 'Collaborators' }} />
      <Reveal className="mt-6 divide-y divide-ios-sep rounded-card bg-ios-card">
        {collaborators.map((c) => (
          <div key={c.name} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:gap-4">
            <span className="font-semibold text-ios-label">
              {c.url ? (
                <a href={c.url} target="_blank" rel="noreferrer" className="hover:text-ios-blue">
                  {c.name}
                </a>
              ) : (
                c.name
              )}
            </span>
            <span className="flex-1 text-sm text-ios-label2">{t(c.affiliation)}</span>
            {c.topic ? <span className="text-xs text-ios-label2">{t(c.topic)}</span> : null}
          </div>
        ))}
      </Reveal>
    </section>
  ) : null
}

/* ------------------------------------------------------------------ */
/* Open positions                                                      */
/* ------------------------------------------------------------------ */

const STATE_STYLE: Record<RecruitState, string> = {
  open: 'bg-ios-green text-white',
  inquire: 'bg-ios-blue text-white',
  paused: 'bg-ios-fill text-ios-label2',
}

export const OpenPositions: React.FC = () => {
  const { t } = useLang()
  const rows: { label: T; s: { state: RecruitState; start: T | null }; href: string }[] = [
    { label: { zh: '大學部專題生', en: 'Undergraduate projects' }, s: recruitment.undergrad, href: to('/join/undergrad') },
    { label: { zh: '碩士班', en: 'Master’s students' }, s: recruitment.master, href: to('/join/graduate') },
    { label: { zh: '博士班', en: 'PhD students' }, s: recruitment.phd, href: to('/join/graduate') },
  ]
  return (
    <section id="people-join" className="scroll-mt-28">
      <SectionTitle
        eyebrow={{ zh: '加入團隊', en: 'Join the team' }}
        title={{ zh: '招募中的職缺', en: 'Open positions' }}
        note={{ zh: `狀態更新於 ${recruitment.updated}。`, en: `Status as of ${recruitment.updated}.` }}
      />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {rows.map((r, i) => (
          <Reveal key={r.href + t(r.label)} delay={i * 0.08} className="h-full">
            <a href={r.href} className="group flex h-full flex-col rounded-card bg-ios-card p-5 transition-shadow hover:shadow-md">
              <span className={`self-start rounded-full px-3 py-1 text-xs font-bold ${STATE_STYLE[r.s.state]}`}>
                {t(STATE_LABEL[r.s.state])}
              </span>
              <h4 className="mt-3 font-semibold text-ios-label">{t(r.label)}</h4>
              {r.s.start ? (
                <p className="mt-1 text-sm text-ios-label2">
                  {t({ zh: '開始時間：', en: 'Start: ' })}
                  {t(r.s.start)}
                </p>
              ) : null}
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-ios-blue">
                {t({ zh: '詳情與題目', en: 'Details & topics' })} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ios-label2">
        <span>
          {t({ zh: '想先問問題？來信 ', en: 'Questions first? Email ' })}
          {pi.email}
        </span>
        <CopyEmailButton className="bg-ios-fill px-4 py-2 text-sm text-ios-label" />
      </Reveal>
    </section>
  )
}
