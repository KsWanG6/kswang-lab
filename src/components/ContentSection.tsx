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
import { Reveal, ScrollHint, ScrollZoom } from './motion/primitives'
import FutureDirections from './research/FutureDirections'
import { GetInvolved, JumpLinks } from './research/ResearchParts'
import { areas, thrusts } from '../data/research'
import { patents, conferencePapers, honors, otherJournalPapers, Achievement } from '../data/achievements'
import { LAB_EMAIL } from './audience/shared'
import { T, useLang } from '../lib/i18n'
import { to } from '../lib/sections'


/** Simple titled list used for patents, conference papers and honors */
const AchievementList: React.FC<{ id?: string; title: T; items: Achievement[] }> = ({ id, title, items }) => {
  const { t } = useLang()
  return (
  <section id={id} className="mt-14 scroll-mt-28">
    <Reveal>
      <h3 className="text-2xl font-semibold text-ios-label mb-4">
        {t(title)} <span className="text-base font-normal text-ios-label2">· {items.length}</span>
      </h3>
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
                  title={t({ zh: '研究領域', en: 'Research Areas' })}
                  subtitle={t({
                    zh: '實驗室的未來方向，以及支撐它的五個研究領域：SERS 與光電感測、奈米與生物技術、表面分析、高分子複合材料與生物高分子，以及金屬奈米粒子／陣列。',
                    en: 'Where the lab is heading, and the five areas its work is built on: SERS & opto-electric sensing, nanotechnology & biotechnology, surface analysis, polymer composites & biopolymers, and metal nanoparticles/arrays.',
                  })}
                  accentGradient="bg-ios-blue"
                />

                <JumpLinks
                  items={[
                    { id: 'research-future', label: { zh: '未來方向', en: 'Future directions' } },
                    { id: 'research-areas', label: { zh: '現有研究領域', en: 'Current research areas' } },
                    { id: 'research-involved', label: { zh: '參與方式', en: 'Get involved' } },
                  ]}
                />

                <FutureDirections />

                <section id="research-areas" className="scroll-mt-28">
                  <Reveal>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-ios-blue">
                      {t({ zh: '現有研究領域', en: 'Current research areas' })}
                    </p>
                    <h3 className="mt-2 mb-6 text-2xl md:text-3xl font-bold tracking-tight text-ios-label">
                      {t({ zh: '42 篇 SCI 論文累積的基礎', en: 'Foundations from 42 SCI papers' })}
                    </h3>
                  </Reveal>
                  <ScrollHint label={t({ zh: '5 個研究領域・往下捲動', en: '5 research areas · scroll for more' })} />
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
                        accent={area.accent}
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
                  accentGradient="bg-ios-purple"
                />
                <JumpLinks
                  items={[
                    { id: 'people-pi', label: { zh: '主持人', en: 'Principal investigator' } },
                    { id: 'people-team', label: { zh: '成員', en: 'Members' } },
                    { id: 'people-join', label: { zh: '招募職缺', en: 'Open positions' } },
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
          [String(publications.length), { zh: 'SCI 期刊論文', en: 'SCI journal papers' }],
          [String(roles.filter((r) => r.first).length), { zh: '第一／共同第一作者', en: 'First / co-first author' }],
          [String(roles.filter((r) => r.corresponding).length), { zh: '通訊作者', en: 'Corresponding author' }],
          [String(roles.filter((r) => r.cover).length), { zh: '期刊封面', en: 'Cover articles' }],
          [String(publicationsMeta.hIndex), 'h-index'],
        ]
        const years = publications.map((p) => p.year)
        return (
          <div>
            <div className="container mx-auto px-4 py-12">
              <div className="max-w-4xl mx-auto">
                <SectionHeader
                  title={t({ zh: '研究發表', en: 'Publications' })}
                  subtitle={t({
                    zh: `${publications.length} 篇 SCI 期刊論文（${Math.min(...years)}–${Math.max(...years)}），以及專利、研討會論文與獲獎。`,
                    en: `${publications.length} SCI journal papers (${Math.min(...years)}–${Math.max(...years)}), plus patents, conference papers and honors.`,
                  })}
                  accentGradient="bg-ios-green"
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
                      <p className="text-2xl font-extrabold text-ios-label">{n}</p>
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
                    <h3 className="mb-4 text-2xl font-semibold text-ios-label">{t({ zh: '精選論文', en: 'Featured' })}</h3>
                  </Reveal>
                  <div className="space-y-4">
                    {featured.map((p, i) => (
                      <PaperCard key={p.doi ?? p.title} p={p} i={i} />
                    ))}
                  </div>
                </section>

                <section id="pub-journal" className="mt-14 scroll-mt-28">
                  <Reveal>
                    <h3 className="mb-4 text-2xl font-semibold text-ios-label">{t({ zh: '期刊論文', en: 'Journal papers' })}</h3>
                  </Reveal>
                  <PublicationsList items={publications} initialYearsToShow={5} loadMoreYears={3} />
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
              <div className="max-w-4xl mx-auto">
                <SectionHeader
                  title={t({ zh: '最新消息', en: 'Lab News' })}
                  subtitle={t({
                    zh: '招生、新研究、論文、專利與獲獎，依時間由新到舊。',
                    en: 'Recruiting, new research, papers, patents and awards — newest first.',
                  })}
                  accentGradient="bg-ios-blue"
                />
                <NewsFeed />
              </div>
            </div>
          </div>
        )

      case 'contact':
        return (
          <div>
            <div className="container mx-auto px-4 py-12">
              <div className="max-w-5xl mx-auto">
                <SectionHeader
                  title={t({ zh: '聯絡我們', en: 'Contact' })}
                  subtitle={t({
                    zh: '歡迎有興趣的學生與合作夥伴來信。',
                    en: 'We welcome inquiries from prospective students and collaborators.',
                  })}
                  accentGradient="bg-ios-pink"
                />

                <div className="grid md:grid-cols-2 gap-8">
                  <Reveal>
                    <h3 className="text-xl font-semibold text-ios-label mb-4">
                      {t({ zh: '實驗室資訊', en: 'Lab Information' })}
                    </h3>
                    <div className="space-y-3 text-ios-label2">
                      <p>
                        <strong>{t({ zh: '聯絡人：', en: 'Contact person: ' })}</strong>
                        {t({ zh: '王冠勛 博士', en: 'Dr. Kuan-Syun Wang (王冠勛)' })}
                      </p>
                      <p>
                        <strong>{t({ zh: '職稱：', en: 'Position: ' })}</strong>
                        {t({
                          zh: '博士後研究員（2023–迄今）；兼任助理教授（2025–2026）',
                          en: 'Postdoctoral Fellow (2023–present); Adjunct Assistant Professor (2025–2026)',
                        })}
                      </p>
                      <p>
                        <strong>{t({ zh: '單位：', en: 'Affiliation: ' })}</strong>
                        {t({
                          zh: '明志科技大學 材料工程系',
                          en: 'Dept. Materials Engineering, Ming Chi University of Technology, Taiwan',
                        })}
                      </p>
                    </div>
                  </Reveal>

                  <Reveal delay={0.1}>
                    <h3 className="text-xl font-semibold text-ios-label mb-4">
                      {t({ zh: '聯絡方式', en: 'Get in Touch' })}
                    </h3>
                    <div className="space-y-3 text-ios-label2">
                      <p>
                        <strong>Email{t({ zh: '：', en: ': ' })}</strong>
                        <a href={`mailto:${LAB_EMAIL}`} className="text-ios-blue hover:opacity-70">
                          {LAB_EMAIL}
                        </a>
                      </p>
                      <p className="text-sm">
                        {t({
                          zh: '請以 Email 聯繫，我們會盡快回覆。',
                          en: 'Email is the best way to reach us; we reply as soon as we can.',
                        })}
                      </p>
                    </div>
                  </Reveal>
                </div>

                <Reveal delay={0.1} className="mt-8 p-6 bg-ios-card rounded-card border border-transparent">
                  <h3 className="text-lg font-semibold text-ios-label mb-3">
                    {t({ zh: '想加入的同學', en: 'Prospective Students' })}
                  </h3>
                  <p className="text-ios-label2">
                    {t({
                      zh: '如果你對 SERS 與電化學感測、分子印跡高分子、MXene／COF 材料、固態電池或相關領域有興趣，歡迎附上履歷與研究興趣來信。「加入我們」頁有大學部與研究生的詳細說明。',
                      en: 'If you are interested in SERS and electrochemical sensing, molecularly imprinted polymers, MXene / COF materials, solid-state batteries, or related fields, email Dr. Wang with your CV and research interests. The Join Us page has details for undergraduate and graduate students.',
                    })}
                  </p>
                  <a href={to('/join/undergrad')} className="mt-3 inline-block text-sm font-semibold text-ios-blue hover:opacity-70">
                    {t({ zh: '前往「加入我們」', en: 'Go to Join Us' })} ›
                  </a>
                </Reveal>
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
