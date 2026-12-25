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
        zh: '用雷射與金屬奈米結構放大分子的訊號（表面增強拉曼散射，SERS），檢測尿毒素、病毒蛋白與環境汙染物。',
        en: 'Laser light and metal nanostructures amplify the signal of molecules (surface-enhanced Raman scattering, SERS) to detect uremic toxins, viral proteins and pollutants.',
      }),
      scene: 'sers3d',
      anchor: '#area-sers',
    },
    {
      title: t({ zh: '奈米技術與生物技術', en: 'Nanotechnology and Biotechnology' }),
      description: t({
        zh: '把磁性與金奈米粒子放上石墨烯等二維材料，讓一種材料就能捕捉並檢測細菌與生物分子。',
        en: 'Magnetic and gold nanoparticles on graphene and other two-dimensional sheets, so that one material can capture and detect bacteria and biomolecules.',
      }),
      image: imgSheets,
      anchor: '#area-nanobio',
    },
    {
      title: t({ zh: '高分子複合材料', en: 'Polymer Composites' }),
      description: t({
        zh: '樹枝狀高分子、自組裝奈米膠囊與石墨烯填充樹脂，用於可撓性感測器與應答型材料。',
        en: 'Dendritic polymers, self-assembled nanocapsules and graphene-filled resins for flexible sensors and responsive materials.',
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
