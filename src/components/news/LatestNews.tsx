/**
 * LatestNews
 * The newest three items from data/news.ts on the home page (pinned first), with a link to all news.
 */
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import ChemText from '../typography/ChemText'
import { Badge, NewsLinks, formatDate } from './NewsFeed'
import { labNews } from '../../data/news'
import { pick, useLang } from '../../lib/i18n'

const latest = [...labNews.filter((n) => n.pinned), ...labNews.filter((n) => !n.pinned)].slice(0, 3)

const LatestNews: React.FC = () => {
  const { t, lang, to } = useLang()
  if (!latest.length) return null
  return (
    <section className="container mx-auto max-w-5xl px-4 pb-24">
      <Reveal>
        <h2 className="text-center text-4xl font-bold tracking-tight text-ios-label md:text-5xl">
          {t({ zh: '最新消息', en: 'Latest news' })}
        </h2>
      </Reveal>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {latest.map((n, i) => (
          <Reveal key={pick(n.title, 'en')} delay={i * 0.08} y={24} className="flex h-full flex-col rounded-card bg-ios-card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge id={n.category} />
              <span className="text-xs text-ios-label2">{formatDate(n.date, lang)}</span>
            </div>
            <h3 className="mt-3 text-lg font-semibold leading-snug text-ios-label">
              <ChemText text={t(n.title)} />
            </h3>
            {n.description ? (
              <p className="mt-2 line-clamp-3 text-sm text-ios-label2">
                <ChemText text={t(n.description)} />
              </p>
            ) : null}
            <div className="mt-auto">
              <NewsLinks links={n.links} />
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6 text-center">
        <a href={to('/news')} className="inline-flex items-center gap-1 text-[19px] text-ios-blue hover:underline">
          {t({ zh: '看所有消息', en: 'All news' })} <ArrowRight className="h-4 w-4" />
        </a>
      </Reveal>
    </section>
  )
}

export default LatestNews
