/**
 * IndustrySection
 * Page for companies interested in collaboration (產學合作).
 * Order follows a company's path: status → technologies (filterable) → patents →
 * ways to work together → process → FAQ → inquiry.
 * Everything that changes lives in data/industry.ts. All text is bilingual.
 */
import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AudiencePage, Block, Faq, Steps } from './shared'
import { Reveal } from '../motion/primitives'
import { FilterChips, IndustryStatusPanel, InquiryPanel, PatentList, TechCard } from './IndustryParts'
import { INDUSTRIES, Industry, collaborationModes, industryStatus, technologies } from '../../data/industry'
import { stats } from '../../data/stats'
import { T, useLang } from '../../lib/i18n'

const statTiles: [string, T][] = [
  [String(stats.papers), { zh: `SCI 期刊論文（${stats.firstYear}–${stats.lastYear}）`, en: `SCI papers (${stats.firstYear}–${stats.lastYear})` }],
  [String(stats.hIndex), 'h-index'],
  [String(stats.patents), { zh: '中華民國發明專利', en: 'Taiwan invention patents' }],
  [String(stats.covers), { zh: '期刊封面論文', en: 'Journal covers' }],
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
      eyebrow={{ zh: 'Industry · 產學合作', en: 'Industry collaboration' }}
      title={{ zh: '把實驗室技術帶進你的產品', en: 'Bring the lab’s technology into your products' }}
      lead={{
        zh: '從感測晶片、檢測基板、功能性塗層到儲能材料，每項技術都有已發表論文或專利支持。下面依序是合作狀態、技術項目、專利、合作方式與洽詢方式。',
        en: 'From sensing chips and test substrates to functional coatings and energy materials, every technology is backed by published papers or patents. Below: status, technologies, patents, ways to work together and how to reach us.',
      }}
      accent="bg-ios-pink"
    >
      <IndustryStatusPanel />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {statTiles.map(([n, label]) => (
          <div key={n + t(label)} className="rounded-card bg-ios-card p-5 text-center">
            <p className="text-3xl font-extrabold text-ios-label">{n}</p>
            <p className="mt-1 text-xs text-ios-label2">{t(label)}</p>
          </div>
        ))}
      </div>

      <section id="industry-tech" className="scroll-mt-28">
        <Block
          title={{ zh: '技術項目', en: 'Technologies' }}
          note={{
            zh: '依你的產業篩選。每張卡片都列出對應的論文與專利，點「洽詢這項技術」會帶入技術名稱。',
            en: 'Filter by your industry. Each card lists its papers and patents; “Ask about this technology” fills in its name for you.',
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
                <div className="grid gap-6 md:grid-cols-2">
                  {ready.map((tc, i) => (
                    <TechCard key={tc.id} tech={tc} i={i} />
                  ))}
                </div>
              ) : null}
              {developing.length ? (
                <div>
                  <h3 className="text-lg font-semibold text-ios-label">
                    {t({ zh: '開發中・歡迎共同開發', en: 'In development · co-development welcome' })}
                  </h3>
                  <p className="mt-1 text-sm text-ios-label2">
                    {t({
                      zh: '來自實驗室的未來研究主軸，適合想及早參與、共同定義規格的合作夥伴。',
                      en: 'From the lab’s future research thrusts — for partners who want to join early and shape the specifications.',
                    })}
                  </p>
                  <div className="mt-4 grid gap-6 md:grid-cols-2">
                    {developing.map((tc, i) => (
                      <TechCard key={tc.id} tech={tc} i={i} />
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
          zh: '均為中華民國發明專利，授權條件依專利權人規定洽談。',
          en: 'All are Taiwan invention patents; licensing terms follow the patent holder’s rules.',
        }}
      >
        <PatentList />
      </Block>

      <Block title={{ zh: '合作方式', en: 'Ways to work together' }}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {collaborationModes.map((m, i) => (
            <Reveal key={m.id} delay={(i % 3) * 0.08} className="h-full rounded-card bg-ios-card p-5">
              <h3 className="font-semibold text-ios-label">{t(m.title)}</h3>
              <dl className="mt-2 space-y-2 text-sm leading-relaxed">
                <div>
                  <dt className="font-medium text-ios-label">{t({ zh: '適合', en: 'Best for' })}</dt>
                  <dd className="text-ios-label2">{t(m.fit)}</dd>
                </div>
                <div>
                  <dt className="font-medium text-ios-label">{t({ zh: '交付內容', en: 'Deliverables' })}</dt>
                  <dd className="text-ios-label2">{t(m.deliverables)}</dd>
                </div>
                {m.duration ? (
                  <div>
                    <dt className="font-medium text-ios-label">{t({ zh: '一般期程', en: 'Typical duration' })}</dt>
                    <dd className="text-ios-label2">{t(m.duration)}</dd>
                  </div>
                ) : null}
              </dl>
            </Reveal>
          ))}
        </div>
      </Block>

      <Block title={{ zh: '合作流程', en: 'How it works' }}>
        <Steps
          accent="bg-ios-pink"
          steps={[
            {
              title: { zh: '來信簡述需求', en: 'Tell us your need' },
              text: {
                zh: '用下方的信件範本，說明產品背景、想解決的問題與時程。',
                en: 'Use the template below to describe your product, the problem and your timeline.',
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
              q: { zh: '只是想先問問看可不可行，也可以來信嗎？', en: 'Can I just ask whether something is feasible?' },
              a: {
                zh: '可以。很多合作都是從一封簡短的信開始，先判斷技術方向是否合適，再決定要不要進一步合作。',
                en: 'Yes. Many collaborations start with a short email; we first judge whether the direction fits, then decide on next steps.',
              },
            },
            {
              q: { zh: '可以先簽保密協議（NDA）再談細節嗎？', en: 'Can we sign an NDA before sharing details?' },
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
                en: 'Yes. We can check whether the project suits a government industry–academia programme and apply jointly.',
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

      <InquiryPanel />
    </AudiencePage>
  )
}

export default IndustrySection
