/**
 * IndustrySection
 * Page for companies interested in collaboration (產學合作).
 * Order follows a company's path: status → track record → technologies (filterable) → patents →
 * ways to work together → process → FAQ → inquiry.
 * Everything that changes lives in data/industry.ts. All text is bilingual.
 */
import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AudiencePage, Block, Faq, Steps } from './shared'
import { Reveal } from '../motion/primitives'
import { InfoLine, WritePanel } from './JoinParts'
import { FilterChips, IndustryStatusPanel, PatentList, TechCard } from './IndustryParts'
import { INDUSTRIES, Industry, collaborationModes, industryStatus, technologies } from '../../data/industry'
import { stats } from '../../data/stats'
import { T, useLang } from '../../lib/i18n'

/** Dr. Wang's own record, made with other groups: the labels must not claim it for the lab */
const statTiles: [string, T][] = [
  [String(stats.papers), { zh: '參與發表的 SCI 論文', en: 'SCI papers co-authored' }],
  [String(stats.hIndex), 'h-index'],
  [String(stats.patents), { zh: '參與發明的專利', en: 'Patents co-invented' }],
  [String(stats.covers), { zh: '獲選期刊封面的論文', en: 'Papers on journal covers' }],
]

const IndustrySection: React.FC = () => {
  const { t } = useLang()
  const [industry, setIndustry] = useState<Industry | null>(null)
  const reduce = useReducedMotion()

  const counts = useMemo(() => {
    const c: Partial<Record<Industry, number>> = {}
    technologies.forEach((tc) => tc.industries.forEach((x) => (c[x] = (c[x] ?? 0) + 1)))
    return c
  }, [])

  const list = industry ? technologies.filter((tc) => tc.industries.includes(industry)) : technologies
  const ready = list.filter((tc) => tc.maturity !== 'developing')
  const developing = list.filter((tc) => tc.maturity === 'developing')

  return (
    <AudiencePage
      title={{ zh: '把感測與材料技術帶\u2060進你的產品', en: 'Bring sensing and materials technology into your products' }}
      lead={{
        zh: '感測晶片、檢測基板、功能性塗層與儲能材料，都以王冠勛博士參與發表的論文與專利為基礎。下面依序是技術項目、專利、合作方式與洽詢方式。',
        en: 'Sensing chips, test substrates, functional coatings and energy materials, all built on papers and patents Dr. Wang has contributed to. Below: technologies, patents, ways to work together and how to reach us.',
      }}
    >
      <IndustryStatusPanel />

      <Reveal className="rounded-card bg-ios-card p-5 md:p-6">
        <h2 className="t-card text-ios-label">{t({ zh: '王冠勛博士的研究紀錄', en: 'Dr. Wang’s research record' })}</h2>
        <p className="mt-1 text-sm text-ios-label2">
          {t({
            zh: `${stats.firstYear}–${stats.lastYear} 年與多個研究團隊共同完成。`,
            en: `Built up with several research groups, ${stats.firstYear}–${stats.lastYear}.`,
          })}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-4">
          {statTiles.map(([n, label]) => (
            <div key={n + t(label)} className="flex flex-col-reverse justify-end">
              <dt className="text-xs text-ios-label2 [text-wrap:balance]">{t(label)}</dt>
              <dd className="text-3xl font-bold leading-tight text-ios-label">{n}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <section id="industry-tech" className="scroll-mt-28">
        <Block
          title={{ zh: '技術項目', en: 'Technologies' }}
          note={{
            zh: '依你的產業篩選。展開卡片可看合作項目、論文與專利；洽詢時會自動帶入技術名稱。',
            en: 'Filter by your industry. Open a card for what we can offer, papers and patents; the contact form already names the technology.',
          }}
        >
          <Reveal>
            <FilterChips options={INDUSTRIES} value={industry} onChange={setIndustry} counts={counts} />
          </Reveal>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={industry ?? 'all'}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 space-y-10"
            >
              {ready.length ? (
                <div className="space-y-3 md:space-y-4">
                  {ready.map((tc) => (
                    <TechCard key={tc.id} tech={tc} />
                  ))}
                </div>
              ) : null}
              {developing.length ? (
                <div>
                  <h3 className="t-card text-ios-label">
                    {t({ zh: '開發中・歡迎共同開發', en: 'In development · partners welcome' })}
                  </h3>
                  <p className="mt-1 text-sm text-ios-label2">
                    {t({
                      zh: '來自實驗室的未來研究主軸，適合想及早參與、共同定義規格的合作夥伴。',
                      en: 'From the lab’s future research thrusts — for partners who want to join early and shape the specifications.',
                    })}
                  </p>
                  <div className="mt-4 space-y-3 md:space-y-4">
                    {developing.map((tc) => (
                      <TechCard key={tc.id} tech={tc} />
                    ))}
                  </div>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </Block>
      </section>

      <Block
        title={{ zh: '專利', en: 'Patents' }}
        note={{
          zh: `王冠勛博士參與發明 ${stats.patents} 項中華民國專利，第一發明人皆為劉定宇。授權條件依專利權人規定洽談。`,
          en: `Dr. Wang is a co-inventor on ${stats.patents} Taiwan patents; the first inventor on all of them is Ting-Yu Liu. Licensing terms follow the patent holder’s rules.`,
        }}
      >
        <PatentList />
      </Block>

      <Block title={{ zh: '合作方式', en: 'Ways to work together' }}>
        <Reveal className="divide-y divide-ios-sep rounded-card bg-ios-card">
          {collaborationModes.map((m) => (
            <div key={m.id} className="px-5 py-3.5 md:grid md:grid-cols-[208px_1fr] md:gap-x-7 md:px-6 md:py-5">
              <h3 className="font-semibold text-ios-label">{t(m.title)}</h3>
              <dl className="mt-1 space-y-1 text-sm leading-relaxed text-ios-label2 md:mt-0">
                <InfoLine label={{ zh: '適合', en: 'Best for' }} value={m.fit} />
                <InfoLine label={{ zh: '交付內容', en: 'Deliverables' }} value={m.deliverables} />
                <InfoLine label={{ zh: '一般期程', en: 'Typical duration' }} value={m.duration} />
              </dl>
            </div>
          ))}
        </Reveal>
      </Block>

      <Block title={{ zh: '合作流程', en: 'How it works' }}>
        <Steps
          steps={[
            {
              title: { zh: '來信簡述需求', en: 'Tell us your need' },
              text: {
                zh: '用聯絡表單寫信，說明產品背景、想解決的問題與時程。',
                en: 'Use the contact form to describe your product, the problem and your timeline.',
              },
            },
            {
              title: { zh: '需求會議', en: 'Scoping meeting' },
              text: {
                zh: '線上或到實驗室討論規格；涉及機密時先簽署保密協議（NDA）。',
                en: 'Discuss specifications online or at the lab; we sign an NDA first when confidential details are involved.',
              },
            },
            {
              title: { zh: '提案與簽約', en: 'Proposal and contract' },
              text: {
                zh: '提出研究或測試計畫、預期成果與經費，經學校程序簽約。',
                en: 'We propose a research or testing plan, expected results and budget, and sign through the university.',
              },
            },
            {
              title: { zh: '執行與交付', en: 'Delivery' },
              text: {
                zh: '定期回報進度，完成後交付數據、報告或技術成果。',
                en: 'Regular progress updates, then data, reports or technology delivered at the end.',
              },
            },
          ]}
        />
      </Block>

      <Block title={{ zh: '常見問題', en: 'FAQ' }}>
        <Faq
          items={[
            {
              q: { zh: '只想先問可不可行，也能來信嗎？', en: 'Can I just ask whether something is feasible?' },
              a: {
                zh: '可以。一封簡短的信就夠了，我們先判斷技術方向是否合適，再一起決定要不要進一步合作。',
                en: 'Yes. A short email is enough; we first judge whether the direction fits, then decide together on next steps.',
              },
            },
            {
              q: { zh: '可以先簽保密協議（NDA）嗎？', en: 'Can we sign an NDA first?' },
              a: {
                zh: '可以。初次來信只需描述大方向，涉及配方、製程等機密內容時，先簽署 NDA 再討論。',
                en: 'Yes. Your first email only needs the general direction; formulations, processes and other confidential details come after an NDA.',
              },
            },
            {
              q: { zh: '合作成果的智慧財產權歸誰？', en: 'Who owns the intellectual property?' },
              a: {
                zh: '依合作契約約定，並遵循學校的產學合作與智慧財產規定；簽約前會先說明清楚。',
                en: 'It is set in the contract, following the university’s collaboration and IP rules, and explained before signing.',
              },
            },
            {
              q: { zh: '費用怎麼估算？', en: 'How is the cost estimated?' },
              a: {
                zh: '依合作方式、工作量與時程而定。樣品分析與技術諮詢通常規模較小，產學計畫則會在提案時列出經費規劃。',
                en: 'It depends on the type of work, effort and timeline. Sample analysis and consulting are usually small; joint projects include a budget in the proposal.',
              },
            },
            {
              q: { zh: '可以搭配政府產學計畫嗎？', en: 'Can we apply for government co-funding?' },
              a: {
                zh: '可以，合作題目可評估是否適合申請政府的產學合作計畫，由企業與實驗室共同提案。',
                en: 'Yes. We can check whether the project suits a government industry–academia program and apply jointly.',
              },
            },
            {
              q: { zh: '「開發中」的技術可以合作嗎？', en: 'Can we work on technologies still in development?' },
              a: {
                zh: '歡迎。這類合作適合想及早參與、一起定義規格的企業，成果與風險分擔會在提案時討論。',
                en: 'Yes. This suits companies that want to join early and shape the specifications; sharing of results and risk is agreed in the proposal.',
              },
            },
            ...(industryStatus.contractor
              ? [{ q: { zh: '由哪個單位簽約？', en: 'Who signs the contract?' }, a: industryStatus.contractor }]
              : []),
          ]}
        />
      </Block>

      <WritePanel
        id="industry-contact"
        kind="industry"
        title={{ zh: '有合作想法？', en: 'Have a collaboration in mind?' }}
        text={{
          zh: '表單已列好要說明的項目：產品背景、想解決的問題、合作方式與時程。簡單寫幾句就好，我們了解後會安排會議討論。',
          en: 'The form lists what helps: product background, the problem, the kind of collaboration and timing. A few lines are enough — we will follow up with a meeting.',
        }}
      />
    </AudiencePage>
  )
}

export default IndustrySection
