/**
 * Content section component with academic layout
 * Professional presentation of lab information using reusable components
 */
import React from 'react'
import SectionHeader from './SectionHeader'
import ResearchAreaFeature from './cards/ResearchAreaFeature'
import { Alumni, Collaborators, OpenPositions, PIProfile, Team } from './people/PeopleParts'
import { peopleMeta } from '../data/people'
import PublicationsList, { PaperCard } from './publications/PublicationsList'
import { publications, publicationsMeta, roleOf } from '../data/publications'
import NewsFeed from './news/NewsFeed'
import { Reveal } from './motion/primitives'
import FutureDirections from './research/FutureDirections'
import { GetInvolved, JumpLinks } from './research/ResearchParts'
import { stats } from '../data/stats'
import { areas, thrusts } from '../data/research'
import { patents, conferencePapers, honors, otherJournalPapers, Achievement } from '../data/achievements'
import { T, useLang } from '../lib/i18n'


/** Simple titled list used for patents, conference papers and honors */
const AchievementList: React.FC<{ id?: string; title: T; items: Achievement[] }> = ({ id, title, items }) => {
  const { t } = useLang()
  return (
  <section id={id} className="mt-14 scroll-mt-28">
    <Reveal>
      <h2 className="t-section text-ios-label mb-4">
        {t(title)} <span className="text-base font-normal text-ios-label2">· {items.length}</span>
      </h2>
    </Reveal>
    <div className="space-y-3">
      {items.map((it, i) => (
        <Reveal key={i} y={16} delay={(i % 3) * 0.05} className="rounded-card bg-ios-card p-4 text-sm text-ios-label2">
          <span className="mr-2 font-semibold text-ios-label tabular-nums">{it.year}</span>
          {t(it.text)}
        </Reveal>
      ))}
    </div>
  </section>
  )
}

/** Props for ContentSection */
interface ContentSectionProps {
  /** Which section to render */
  currentSection: string
}

/**
 * ContentSection
 * Renders different sections based on the current selection.
 */
const ContentSection: React.FC<ContentSectionProps> = ({ currentSection }) => {
  const { t } = useLang()
  /**
   * Render the section content chosen by user
   */
  const renderContent = () => {
    switch (currentSection) {
      case 'research':
        return (
          <div>
            <div className="container mx-auto px-4 py-12">
              <div className="max-w-5xl mx-auto">
                <SectionHeader
                  title={t({ zh: '研究', en: 'Research' })}
                  subtitle={t({
                    zh: '先看接下來的三個研究主軸，再看支撐它們的五個研究領域。',
                    en: 'The three thrusts ahead, then the five areas of published work they grow out of.',
                  })}
                />

                <JumpLinks
                  items={[
                    { id: 'research-future', label: { zh: '未來方向', en: 'Future directions' } },
                    { id: 'research-areas', label: { zh: '已發表的研究基礎', en: 'Published groundwork' } },
                    { id: 'research-involved', label: { zh: '參與方式', en: 'Get involved' } },
                  ]}
                />

                <FutureDirections />

                <section id="research-areas" className="scroll-mt-28">
                  <Reveal>
                    <h2 className="t-section text-ios-label">
                      {t({ zh: '已發表的研究基礎', en: 'Published groundwork' })}
                    </h2>
                    <p className="t-lead mb-6 mt-2 text-ios-label2">
                      {t({ zh: `來自王冠勛博士參與發表的 ${stats.papers} 篇 SCI 論文`, en: `Drawn from the ${stats.papers} SCI papers Dr. Wang has co-authored` })}
                    </p>
                  </Reveal>
                  <div className="space-y-5 md:space-y-6">
                    {areas.map((area, i) => (
                      <ResearchAreaFeature
                        key={area.id}
                        id={`area-${area.id}`}
                        index={i}
                        title={t(area.title)}
                        question={t(area.question)}
                        description={t(area.description)}
                        image={area.image}
                        topics={area.topics.map(t)}
                        papers={area.papers}
                        leadsTo={thrusts
                          .filter((th) => th.buildsOn.includes(area.id))
                          .map((th) => ({ stage: t(th.stage), title: t(th.title), accent: th.accent }))}
                      />
                    ))}
                  </div>
                </section>

                <div className="mt-16">
                  <GetInvolved />
                </div>
              </div>
            </div>
          </div>
        )

      case 'people':
        return (
          <div>
            <div className="container mx-auto px-4 py-12">
              <div className="max-w-5xl mx-auto">
                <SectionHeader
                  title={t({ zh: '成員', en: 'People' })}
                  subtitle={t({ zh: '主持人、團隊成員，以及如何加入。', en: 'The principal investigator, the team, and how to join it.' })}
                />
                <JumpLinks
                  items={[
                    { id: 'people-pi', label: { zh: '主持人', en: 'Principal investigator' } },
                    { id: 'people-team', label: { zh: '成員', en: 'Members' } },
                    { id: 'people-join', label: { zh: '招募對象', en: 'Who can join' } },
                  ]}
                />
                <div className="space-y-16">
                  <section id="people-pi" className="scroll-mt-28">
                    <PIProfile />
                  </section>
                  <Team />
                  <Alumni />
                  <Collaborators />
                  <OpenPositions />
                </div>
                <p className="mt-10 text-right text-xs text-ios-label2">
                  {t({ zh: '更新於', en: 'Updated' })} {peopleMeta.updated}
                </p>
              </div>
            </div>
          </div>
        )

      case 'publications': {
        const roles = publications.map(roleOf)
        const featured = publications.filter((p) => /cover image|representative work/i.test(p.journalMeta))
        const pubStats: [string, T][] = [
          [String(stats.papers), { zh: 'SCI 期刊論文', en: 'SCI journal papers' }],
          [String(roles.filter((r) => r.first).length), { zh: '第一／共同第一作者', en: 'First / co-first author' }],
          [String(roles.filter((r) => r.corresponding).length), { zh: '通訊作者', en: 'Corresponding author' }],
          [String(stats.covers), { zh: '期刊封面', en: 'Cover articles' }],
          [String(stats.hIndex), 'h-index'],
        ]
        return (
          <div>
            <div className="container mx-auto px-4 py-12">
              <div className="max-w-5xl mx-auto">
                <SectionHeader
                  title={t({ zh: '研究發表', en: 'Publications' })}
                  subtitle={t({
                    zh: `王冠勛博士參與發表的 ${stats.papers} 篇 SCI 期刊論文（${stats.firstYear}–${stats.lastYear}），以及專利、研討會論文與獲獎。`,
                    en: `${stats.papers} SCI journal papers co-authored by Dr. Wang (${stats.firstYear}–${stats.lastYear}), plus patents, conference papers and honors.`,
                  })}
                />

                <JumpLinks
                  items={[
                    { id: 'pub-featured', label: { zh: '精選', en: 'Featured' } },
                    { id: 'pub-journal', label: { zh: '期刊論文', en: 'Journal papers' } },
                    { id: 'pub-patents', label: { zh: '專利', en: 'Patents' } },
                    { id: 'pub-conference', label: { zh: '研討會論文', en: 'Conference papers' } },
                    { id: 'pub-honors', label: { zh: '獲獎', en: 'Honors & awards' } },
                    { id: 'pub-other', label: { zh: '中文及其他期刊', en: 'Other journals' } },
                  ]}
                />

                <Reveal className="flex flex-wrap gap-3">
                  {pubStats.filter(([n]) => n !== '0').map(([n, label]) => (
                    <div key={t(label)} className="min-w-[140px] flex-1 rounded-card bg-ios-card p-4 text-center">
                      <p className="text-2xl font-bold text-ios-label">{n}</p>
                      <p className="mt-1 text-xs text-ios-label2">{t(label)}</p>
                    </div>
                  ))}
                </Reveal>
                <Reveal className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-ios-label2">
                  <span>
                    {t({
                      zh: `更新於 ${publicationsMeta.updated}・主持人姓名以粗體標示`,
                      en: `Updated ${publicationsMeta.updated} · PI name shown in bold`,
                    })}
                  </span>
                  <a href={publicationsMeta.scholarUrl} target="_blank" rel="noreferrer" className="text-ios-blue hover:opacity-70">
                    {t({ zh: 'Google Scholar 引用數', en: 'Citations on Google Scholar' })} ›
                  </a>
                </Reveal>

                <section id="pub-featured" className="mt-14 scroll-mt-28">
                  <Reveal>
                    <h2 className="t-section mb-4 text-ios-label">{t({ zh: '精選論文', en: 'Featured' })}</h2>
                  </Reveal>
                  <div className="space-y-4">
                    {featured.map((p, i) => (
                      <PaperCard key={p.doi ?? p.title} p={p} i={i} heading="h3" />
                    ))}
                  </div>
                </section>

                <section id="pub-journal" className="mt-14 scroll-mt-28">
                  <Reveal>
                    <h2 className="t-section mb-4 text-ios-label">{t({ zh: '期刊論文', en: 'Journal papers' })}</h2>
                  </Reveal>
                  <PublicationsList items={publications} initialYearsToShow={2} loadMoreYears={3} />
                </section>

                <AchievementList id="pub-patents" title={{ zh: '專利', en: 'Patents' }} items={patents} />
                <AchievementList
                  id="pub-conference"
                  title={{ zh: '國際研討會論文', en: 'International Conference Papers' }}
                  items={conferencePapers}
                />
                <AchievementList id="pub-honors" title={{ zh: '獲獎', en: 'Honors & Awards' }} items={honors} />
                <AchievementList
                  id="pub-other"
                  title={{ zh: '中文及其他期刊論文', en: 'Chinese and Other Journal Publications' }}
                  items={otherJournalPapers}
                />
              </div>
            </div>
          </div>
        )
      }

      case 'news':
        return (
          <div>
            <div className="container mx-auto px-4 py-12">
              <div className="max-w-5xl mx-auto">
                <SectionHeader
                  title={t({ zh: '最新消息', en: 'News' })}
                  subtitle={t({
                    zh: '實驗室的招生與研究消息，以及王冠勛博士參與的論文、專利與獲獎。',
                    en: 'Recruiting and research news from the lab, and papers, patents and awards involving Dr. Wang.',
                  })}
                />
                <NewsFeed />
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  if (currentSection === 'home') {
    return null // Hero component handles home content
  }

  return renderContent()
}

export default ContentSection
