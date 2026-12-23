/**
 * FutureDirections
 * The lab's forward research plan: one core theme, three guiding values and three staged
 * thrusts. Content lives in data/research.ts.
 */
import React from 'react'
import { Reveal } from '../motion/primitives'
import { researchMeta, thrusts, values } from '../../data/research'
import { ThrustCard } from './ResearchParts'
import { useLang } from '../../lib/i18n'

const FutureDirections: React.FC = () => {
  const { t } = useLang()
  return (
  <section id="research-future" className="mb-16 scroll-mt-28">
    <Reveal>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-ios-blue">
          {t({ zh: '未來研究方向', en: 'Future research directions' })}
        </p>
        <p className="text-xs text-ios-label2">
          {t({ zh: '更新於', en: 'Updated' })} {researchMeta.updated}
        </p>
      </div>
      <h2 className="mt-2 text-2xl md:text-3xl font-bold tracking-tight text-ios-label">
        {t({ zh: '分子辨識電化學界面材料', en: 'Molecular-recognition electrochemical interface materials' })}
      </h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-ios-label2">
        {t({
          zh: '整合分子拓印高分子（MIP）、二維導電 MXene 與共價有機框架（COF）三個材料平台，依可行性與資源分三階段推進。三者的核心相同：先設計奈米結合位點的幾何與化學，再賦予它辨識或篩分的功能。',
          en: 'Three material platforms — molecularly imprinted polymers (MIP), two-dimensional conductive MXene and covalent organic frameworks (COF) — advanced in three stages ordered by feasibility and resources. All three share one core: design the geometry and chemistry of nanoscale binding sites first, then give them a recognition or sieving function.',
        })}
      </p>
    </Reveal>

    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {values.map((v, i) => (
        <Reveal key={t(v.title)} delay={i * 0.08} className="rounded-card bg-ios-card p-5">
          <h3 className="font-semibold text-ios-label">{t(v.title)}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ios-label2">{t(v.text)}</p>
        </Reveal>
      ))}
    </div>

    <div className="mt-8 space-y-6">
      {thrusts.map((t, i) => (
        <ThrustCard key={t.id} t={t} i={i} />
      ))}
    </div>
  </section>
  )
}

export default FutureDirections
