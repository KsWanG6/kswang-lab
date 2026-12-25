/**
 * Home page: who the lab is, its published work and record, where the research goes next, news, and
 * an entry for each kind of visitor. The scroll-driven scenes are in home/HomeScenes.tsx.
 */
import React from 'react'
import AudienceGateway from './audience/AudienceGateway'
import LatestNews from './news/LatestNews'
import { Reveal } from './motion/primitives'
import { Chapter, HeroZoom, ScrubStatement, StatsRow, ThemeChapters } from './home/HomeScenes'
import NextThrusts from './home/NextThrusts'
import { useLang } from '../lib/i18n'

// Rendered from 3D models: scripts/blender/sers.py --hero
import imgHero from '../assets/illustrations/hero-sers-3d.jpg'
import imgHeroTall from '../assets/illustrations/hero-sers-3d-tall.jpg'
// scripts/blender/areas.py sheets, dendrimer
import imgSheets from '../assets/illustrations/2d-nanohybrids.jpg'
import imgDendrimer from '../assets/illustrations/dendrimer.jpg'

const Hero: React.FC = () => {
  const { t } = useLang()

  /** The three research themes shown as pinned chapters */
  const chapters: Chapter[] = [
    {
      title: t({ zh: 'SERS 與電化學感測', en: 'SERS and Electrochemical Sensing' }),
      description: t({
        zh: '高靈敏度檢測生物分子與環境汙染物，例如尿毒素與 SARS-CoV-2 S1 蛋白。',
        en: 'Highly sensitive detection of biomolecules and environmental pollutants, such as uremic toxins and the SARS‑CoV‑2 S1 protein.',
      }),
      scene: 'sers3d',
      anchor: '#area-sers',
    },
    {
      title: t({ zh: '奈米混成與二維材料', en: 'Nanohybrids and Two-Dimensional Materials' }),
      description: t({
        zh: '石墨烯／rGO、金銀奈米島與磁性奈米粒子的功能化與應用。',
        en: 'Functionalization and applications of graphene/rGO, Au/Ag nano-islands, and magnetic nanoparticles.',
      }),
      image: imgSheets,
      anchor: '#area-nanobio',
    },
    {
      title: t({ zh: '高分子與生醫材料', en: 'Polymers and Biomedical Materials' }),
      description: t({
        zh: '樹枝狀高分子、自組裝奈米膠囊，以及可撓性、超疏水基板的合成與加工。',
        en: 'Synthesis and processing of dendritic polymers, self-assembled nanocapsules, and flexible, superhydrophobic substrates.',
      }),
      image: imgDendrimer,
      anchor: '#area-polymer',
    },
  ]

  return (
    <>
      <HeroZoom image={imgHero} imageTall={imgHeroTall} />
      <ThemeChapters chapters={chapters} />
      <StatsRow />
      <ScrubStatement
        key={t({ zh: 'zh', en: 'en' })}
        text={t({
          zh: '接下來，|我們要設計|能辨識分子、|篩分離子的|奈米結合位點。',
          en: 'Next, we are designing nanoscale binding sites that recognize molecules and sieve ions.',
        })}
      />
      <NextThrusts />
      <LatestNews />
      <section className="home-frame pb-4">
        <Reveal>
          <h2 className="t-chapter text-ios-label">
            {t({ zh: '找到你的入口', en: 'Find your path.' })}
          </h2>
        </Reveal>
        <Reveal delay={0.15} y={24}>
          <AudienceGateway />
        </Reveal>
      </section>
    </>
  )
}

export default Hero
