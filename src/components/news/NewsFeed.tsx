/**
 * NewsFeed
 * News page body: pinned items, category filter and a year-grouped timeline.
 * Content comes from data/news.ts.
 */
import React, { useMemo, useState } from 'react'
import { ArrowRight, ExternalLink, Pin } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import ChemText from '../typography/ChemText'
import { Lang, pick, useLang } from '../../lib/i18n'
import { NEWS_CATEGORIES, NewsCategory, NewsItem, labNews, newsMeta } from '../../data/news'
import { to } from '../../lib/sections'

const cat = (id: NewsCategory) => NEWS_CATEGORIES.find((c) => c.id === id)!

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** zh: '2026-12' → '2026 年 12 月' · en: '2026-12' → 'Dec 2026', '2026-12-11' → '11 Dec 2026' */
const formatDate = (d: string, lang: Lang) => {
  const [y, m, day] = d.split('-')
  if (lang === 'en') return [day && Number(day), m && MONTHS[Number(m) - 1], y].filter(Boolean).join(' ')
  return [y && `${y} 年`, m && `${Number(m)} 月`, day && `${Number(day)} 日`].filter(Boolean).join(' ')
}

const NewsLinks: React.FC<{ links?: NewsItem['links'] }> = ({ links }) => {
  const { t } = useLang()
  return links && links.length ? (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
      {links.map((l) => {
        const internal = l.href.startsWith('/')
        return (
          <a
            key={l.href}
            href={internal ? to(l.href) : l.href}
            {...(internal ? {} : { target: '_blank', rel: 'noreferrer' })}
            className="inline-flex items-center gap-1 text-sm font-semibold text-ios-blue hover:opacity-70"
          >
            {t(l.label)}
            {internal ? <ArrowRight className="h-3.5 w-3.5" /> : <ExternalLink className="h-3.5 w-3.5" />}
          </a>
        )
      })}
    </div>
  ) : null
}

const Badge: React.FC<{ id: NewsCategory }> = ({ id }) => {
  const { t } = useLang()
  const c = cat(id)
  return <span className={`rounded-full ${c.tint} px-2.5 py-0.5 text-xs font-bold text-white`}>{t(c.label)}</span>
}

const NewsCard: React.FC<{ n: NewsItem; i: number }> = ({ n, i }) => {
  const { t, lang } = useLang()
  return (
  <Reveal delay={(i % 3) * 0.05} y={20} className="relative pl-8">
    <span
      className={`absolute left-0 top-2 h-3 w-3 rounded-full ${cat(n.category).tint}`}
      aria-hidden="true"
    />
    <div className="rounded-card bg-ios-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge id={n.category} />
        <span className="text-xs text-ios-label2">{formatDate(n.date, lang)}</span>
      </div>
      <h4 className="mt-2 text-lg font-semibold leading-snug text-ios-label">
        <ChemText text={t(n.title)} />
      </h4>
      {n.description ? (
        <p className="mt-1.5 text-sm leading-relaxed text-ios-label2">
          <ChemText text={t(n.description)} />
        </p>
      ) : null}
      <NewsLinks links={n.links} />
    </div>
  </Reveal>
  )
}

const NewsFeed: React.FC = () => {
  const { t, lang } = useLang()
  const [filter, setFilter] = useState<NewsCategory | null>(null)
  const pinned = labNews.filter((n) => n.pinned)

  const counts = useMemo(() => {
    const c: Partial<Record<NewsCategory, number>> = {}
    labNews.forEach((n) => (c[n.category] = (c[n.category] ?? 0) + 1))
    return c
  }, [])

  // Pinned items sit on top, so the unfiltered timeline leaves them out
  const list = labNews.filter((n) => (filter ? n.category === filter : !n.pinned))
  const byYear = useMemo(() => {
    const m = new Map<string, NewsItem[]>()
    list.forEach((n) => {
      const y = n.date.slice(0, 4)
      if (!m.has(y)) m.set(y, [])
      m.get(y)!.push(n)
    })
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  }, [list])

  if (labNews.length === 0) return <p className="text-ios-label2">{t({ zh: '目前尚無最新消息。', en: 'No news yet.' })}</p>

  return (
    <div className="space-y-10">
      {pinned.map((n) => (
        <Reveal key={pick(n.title, 'en')} className="rounded-card border border-ios-sep bg-ios-card p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-ios-fill px-2.5 py-0.5 text-xs font-bold text-ios-label">
              <Pin className="h-3 w-3" /> {t({ zh: '置頂', en: 'Pinned' })}
            </span>
            <Badge id={n.category} />
            <span className="text-xs text-ios-label2">{formatDate(n.date, lang)}</span>
          </div>
          <h3 className="mt-3 text-xl font-semibold text-ios-label">{t(n.title)}</h3>
          {n.description ? <p className="mt-2 leading-relaxed text-ios-label2">{t(n.description)}</p> : null}
          <NewsLinks links={n.links} />
        </Reveal>
      ))}

      <div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t({ zh: '依類別篩選', en: 'Filter by category' })}>
          {[null, ...NEWS_CATEGORIES.filter((c) => counts[c.id]).map((c) => c.id)].map((id) => {
            const active = filter === id
            return (
              <button
                key={id ?? 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(id)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active ? 'bg-ios-label text-ios-card' : 'bg-ios-fill text-ios-label2 hover:text-ios-label'
                }`}
              >
                {id ? t(cat(id).label) : t({ zh: '全部', en: 'All' })}
                <span className="ml-1 opacity-60">{id ? counts[id] : labNews.length}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-2 px-1 text-xs text-ios-label2">
          {t({ zh: '更新於', en: 'Updated' })} {newsMeta.updated}
        </p>
      </div>

      {byYear.map(([year, items]) => (
        <section key={year}>
          <Reveal>
            <h3 className="mb-4 text-xl font-semibold text-ios-label">
              {year} <span className="text-sm font-normal text-ios-label2">· {items.length}</span>
            </h3>
          </Reveal>
          <div className="relative space-y-4 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-ios-sep">
            {items.map((n, i) => (
              <NewsCard key={pick(n.title, 'en')} n={n} i={i} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export default NewsFeed
