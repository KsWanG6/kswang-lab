/**
 * Home page: a sequence of scroll-driven scenes (see home/HomeScenes.tsx), ending with the
 * audience entry cards.
 */
import React from 'react'
import AudienceGateway from './audience/AudienceGateway'
import LatestNews from './news/LatestNews'
import { Reveal } from './motion/primitives'
import { Chapter, HeroZoom, ScrubStatement, StatsRow, ThemeChapters } from './home/HomeScenes'
import { useLang } from '../lib/i18n'

// Rendered from 3D models: scripts/blender/sers.py --hero
import imgHero from '../assets/illustrations/hero-sers-3d.jpg'
import imgHeroTall from '../assets/illustrations/hero-sers-3d-tall.jpg'
// scripts/blender/areas.py sheets, dendrimer
import imgSheets from '../assets/illustrations/2d-nanohybrids.jpg'
import imgDendrimer from '../assets/illustrations/dendrimer.jpg'

/** Props for Hero */
interface HeroProps {
  /** Navigation handler passed from Home to switch sections */
  onNavigate?: (section: string) => void
}

const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  const { t } = useLang()

  /** The three research themes shown as pinned chapters */
  const chapters: Chapter[] = [
    {
      title: t({ zh: 'SERS 與電化學檢測', en: 'SERS and Electrochemical Detection' }),
      description: t({
        zh: '高靈敏度檢測生物分子與環境汙染物，例如尿毒素與 SARS-CoV-2 S1 蛋白。',
        en: 'Highly sensitive detection of biomolecules and environmental pollutants, such as uremic toxins and the SARS‑CoV‑2 S1 protein.',
      }),
      scene: 'sers3d',
      section: 'research',
    },
    {
      title: t({ zh: '奈米混成與二維材料', en: 'Nanohybrids and Two-Dimensional Materials' }),
      description: t({
        zh: '石墨烯／rGO、金銀奈米島與磁性奈米粒子的功能化與應用。',
        en: 'Functionalization and applications of graphene/rGO, Au/Ag nano-islands, and magnetic nanoparticles.',
      }),
      image: imgSheets,
      section: 'research',
    },
    {
      title: t({ zh: '高分子與生醫材料', en: 'Polymers and Biomedical Materials' }),
      description: t({
        zh: '樹枝狀高分子、自組裝奈米膠囊，以及可撓性、超疏水基板的合成與加工。',
        en: 'Synthesis and processing of dendritic polymers, self-assembled nanocapsules, and flexible, superhydrophobic substrates.',
      }),
      image: imgDendrimer,
      section: 'research',
    },
  ]

  return (
    <>
      <HeroZoom image={imgHero} imageTall={imgHeroTall} onNavigate={onNavigate} />
      <ScrubStatement
        key={t({ zh: 'zh', en: 'en' })}
        text={t({
          zh: '設計能|辨識分子、|篩分離子的|奈米結合位點——|用於精準感測|與下一代電池。',
          en: 'Designing nanoscale binding sites that recognize molecules and sieve ions — for precision sensing and next-generation batteries.',
        })}
      />
      <ThemeChapters chapters={chapters} onNavigate={onNavigate} />
      <StatsRow />
      <LatestNews />
      <section className="container mx-auto max-w-5xl px-4 pb-24">
        <Reveal>
          <h2 className="t-chapter text-center text-ios-label">
            {t({ zh: '找到你的入口', en: 'Find your path.' })}
          </h2>
        </Reveal>
        <Reveal delay={0.15} y={24}>
          <AudienceGateway onNavigate={onNavigate} />
        </Reveal>
      </section>
    </>
  )
}

export default Hero
