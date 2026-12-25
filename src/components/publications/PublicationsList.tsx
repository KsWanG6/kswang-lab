/**
 * PublicationsList
 * Searchable, filterable list of journal papers grouped by year, with "Load more" for older
 * years. Topic tags and author roles come from data/publications.ts.
 */
import { Reveal } from '../motion/primitives'
import React, { useMemo, useState } from 'react'
import { Check, Copy, ExternalLink, Search, X } from 'lucide-react'
import ChemText from '../typography/ChemText'
import { T, useLang } from '../../lib/i18n'
import { Publication, TOPICS, TopicId, publicationsMeta, roleOf, topicsOf } from '../../data/publications'

export type { Publication }

type RoleFilter = 'first' | 'corresponding' | 'cover'
const ROLE_FILTERS: { id: RoleFilter; label: T }[] = [
  { id: 'first', label: { zh: '第一／共同第一作者', en: 'First / co-first author' } },
  { id: 'corresponding', label: { zh: '通訊作者', en: 'Corresponding author' } },
  { id: 'cover', label: { zh: '期刊封面', en: 'Cover article' } },
]

/** Journal, volume and pages, without the notes that are shown as labels */
const journalLine = (p: Publication) =>
  p.journalMeta.replace(/\s*[([](SCI|Co-first author|Cover Image|Representative work)[)\]]/gi, '')

/** Plain-text citation for the clipboard */
const citation = (p: Publication) =>
  `${p.authors.replace(/\*/g, '')}. ${p.title}. ${journalLine(p)} (${p.year}).${
    p.doi ? ` https://doi.org/${p.doi}` : ''
  }`

/** Author list with the PI's name in bold */
const Authors: React.FC<{ text: string }> = ({ text }) => {
  const name = publicationsMeta.piName
  const parts = text.split(name)
  return (
    <>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < parts.length - 1 ? <strong className="font-semibold text-ios-label">{name}</strong> : null}
        </React.Fragment>
      ))}
    </>
  )
}

const CopyCitation: React.FC<{ p: Publication }> = ({ p }) => {
  const { t } = useLang()
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(citation(p))
          setDone(true)
          window.setTimeout(() => setDone(false), 1800)
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="inline-flex items-center gap-1 text-sm text-ios-label2 hover:text-ios-label"
    >
      {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? t({ zh: '已複製', en: 'Copied' }) : t({ zh: '複製引用', en: 'Copy citation' })}
    </button>
  )
}

const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
      active ? 'bg-ios-label text-ios-card' : 'bg-ios-fill text-ios-label2 hover:text-ios-label'
    }`}
  >
    {children}
  </button>
)

/** @param heading level of the title: h3 directly under a section title, h4 under a year */
export const PaperCard: React.FC<{ p: Publication; i?: number; heading?: 'h3' | 'h4' }> = ({ p, i = 0, heading: Heading = 'h4' }) => {
  const { t } = useLang()
  const role = roleOf(p)
  const topics = topicsOf(p)
  return (
    <Reveal y={24} delay={(i % 3) * 0.06} className="rounded-card bg-ios-card p-5">
      {role.first || role.corresponding || role.cover ? (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {role.cover ? <span className="rounded-full tag-amber px-2.5 py-0.5 text-xs font-semibold">{t({ zh: '封面', en: 'Cover' })}</span> : null}
          {role.first ? <span className="rounded-full tag-blue px-2.5 py-0.5 text-xs font-semibold">{role.coFirst ? t({ zh: '共同第一作者', en: 'Co-first author' }) : t({ zh: '第一作者', en: 'First author' })}</span> : null}
          {role.corresponding ? (
            <span className="rounded-full tag-violet px-2.5 py-0.5 text-xs font-semibold">
              {t({ zh: '通訊作者', en: 'Corresponding' })}
            </span>
          ) : null}
        </div>
      ) : null}
      <Heading className="mb-2 font-medium text-ios-label">
        {p.doi ? (
          <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" className="transition-colors hover:text-ios-blue">
            <ChemText text={p.title} />
          </a>
        ) : (
          <ChemText text={p.title} />
        )}
      </Heading>
      <p className="mb-1 text-sm text-ios-label2">
        <ChemText text={journalLine(p)} />
      </p>
      <p className="text-sm text-ios-label2">
        <Authors text={p.authors} />
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {p.doi ? (
          <a
            href={`https://doi.org/${p.doi}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm text-ios-blue hover:opacity-70"
          >
            DOI: {p.doi}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : null}
        <CopyCitation p={p} />
        {topics.length ? (
          <span className="flex flex-wrap gap-1.5">
            {topics.map((tp) => (
              <span key={tp} className="rounded-full bg-ios-fill px-2 py-0.5 text-xs text-ios-label2">
                {t(TOPICS.find((x) => x.id === tp)!.label)}
              </span>
            ))}
          </span>
        ) : null}
      </div>
    </Reveal>
  )
}

export interface PublicationsListProps {
  items: Publication[]
  /** Initial number of years to show (from latest) */
  initialYearsToShow?: number
  /** Number of years to reveal per "Load more" click */
  loadMoreYears?: number
}

const PublicationsList: React.FC<PublicationsListProps> = ({ items, initialYearsToShow = 5, loadMoreYears = 3 }) => {
  const { t } = useLang()
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<TopicId | null>(null)
  const [role, setRole] = useState<RoleFilter | null>(null)
  const q = query.trim().toLowerCase()
  const filtering = !!(q || topic || role)

  const topicCounts = useMemo(() => {
    const c: Partial<Record<TopicId, number>> = {}
    items.forEach((p) => topicsOf(p).forEach((x) => (c[x] = (c[x] ?? 0) + 1)))
    return c
  }, [items])
  const roleCounts = useMemo(() => {
    const c: Record<RoleFilter, number> = { first: 0, corresponding: 0, cover: 0 }
    items.forEach((p) => {
      const r = roleOf(p)
      ;(Object.keys(c) as RoleFilter[]).forEach((k) => r[k] && c[k]++)
    })
    return c
  }, [items])

  const filtered = useMemo(
    () =>
      items.filter(
        (p) =>
          (!q || [p.title, p.authors, p.journalMeta, String(p.year), p.doi ?? ''].join(' ').toLowerCase().includes(q)) &&
          (!topic || topicsOf(p).includes(topic)) &&
          (!role || roleOf(p)[role]),
      ),
    [items, q, topic, role],
  )

  const { yearsDesc, byYear } = useMemo(() => {
    const map = new Map<number, Publication[]>()
    for (const pub of filtered) {
      if (!map.has(pub.year)) map.set(pub.year, [])
      map.get(pub.year)!.push(pub)
    }
    return { yearsDesc: Array.from(map.keys()).sort((a, b) => b - a), byYear: map }
  }, [filtered])

  const [visibleYearCount, setVisibleYearCount] = useState(initialYearsToShow)
  const canLoadMore = !filtering && visibleYearCount < yearsDesc.length
  const visibleYears = filtering ? yearsDesc : yearsDesc.slice(0, visibleYearCount)
  const hiddenCount = filtered.filter((p) => !visibleYears.includes(p.year)).length

  const reset = () => {
    setQuery('')
    setTopic(null)
    setRole(null)
  }

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <label className="relative block">
          <span className="sr-only">{t({ zh: '搜尋論文', en: 'Search publications' })}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ios-label2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t({
              zh: '搜尋標題、作者、期刊或關鍵字（如 uremic、MXene、graphene）',
              en: 'Search title, author, journal or keyword (e.g. uremic, MXene, graphene)',
            })}
            className="w-full rounded-full bg-ios-card py-3 pl-11 pr-11 text-[15px] text-ios-label placeholder:text-ios-label2 outline-none ring-1 ring-inset ring-ios-sep focus:ring-2 focus:ring-ios-blue [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t({ zh: '清除搜尋', en: 'Clear search' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ios-label2 hover:bg-ios-fill"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </label>

        <div className="flex flex-wrap gap-2" role="group" aria-label={t({ zh: '依主題篩選', en: 'Filter by topic' })}>
          <Chip active={!topic} onClick={() => setTopic(null)}>
            {t({ zh: '全部主題', en: 'All topics' })}
          </Chip>
          {TOPICS.filter((x) => topicCounts[x.id]).map((x) => (
            <Chip key={x.id} active={topic === x.id} onClick={() => setTopic(topic === x.id ? null : x.id)}>
              {t(x.label)}
              <span className="ml-1 font-normal">{topicCounts[x.id]}</span>
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t({ zh: '依作者角色篩選', en: 'Filter by role' })}>
          {ROLE_FILTERS.filter((r) => roleCounts[r.id]).map((r) => (
            <Chip key={r.id} active={role === r.id} onClick={() => setRole(role === r.id ? null : r.id)}>
              {t(r.label)}
              <span className="ml-1 font-normal">{roleCounts[r.id]}</span>
            </Chip>
          ))}
        </div>

        <p className="px-1 text-sm text-ios-label2" aria-live="polite">
          {filtering ? (
            <>
              {t({
                zh: `${items.length} 篇中有 ${filtered.length} 篇符合`,
                en: `${filtered.length} of ${items.length} papers match`,
              })}{' '}
              ·{' '}
              <button type="button" onClick={reset} className="text-ios-blue hover:opacity-70">
                {t({ zh: '清除篩選', en: 'Clear filters' })}
              </button>
            </>
          ) : (
            t({ zh: `共 ${items.length} 篇`, en: `${items.length} papers` })
          )}
        </p>
      </div>

      {visibleYears.map((year) => (
        <div key={year}>
          <Reveal y={20}>
            <h3 className="t-card mb-3 text-ios-label">
              {year} <span className="text-sm font-normal text-ios-label2">· {byYear.get(year)!.length}</span>
            </h3>
          </Reveal>
          <div className="space-y-4">
            {byYear.get(year)!.map((p, idx) => (
              <PaperCard key={p.doi ?? p.title} p={p} i={idx} />
            ))}
          </div>
        </div>
      ))}

      {filtering && filtered.length === 0 ? (
        <p className="rounded-card bg-ios-card p-6 text-center text-ios-label2">
          {t({ zh: '沒有符合條件的論文。', en: 'No papers match these filters.' })}
        </p>
      ) : null}

      {canLoadMore ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleYearCount((c) => Math.min(c + loadMoreYears, yearsDesc.length))}
            className="rounded-full bg-ios-blue px-6 py-3 font-semibold text-white hover:opacity-80"
          >
            {t({ zh: `看更早的論文（還有 ${hiddenCount} 篇）`, en: `Show earlier papers (${hiddenCount} more)` })}
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default PublicationsList
