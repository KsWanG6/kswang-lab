/**
 * NextThrusts
 * The three research thrusts on the home page: what each is for in plain words, then its technical
 * name. Titles and status come from data/research.ts.
 */
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '../motion/primitives'
import { THRUST_STATE_LABEL, thrusts } from '../../data/research'
import { Bi, useLang } from '../../lib/i18n'
import imgMip from '../../assets/illustrations/mip.jpg'
import imgPhotoelectrode from '../../assets/illustrations/cof-photoelectrode-3d.jpg'
import imgElectrolyte from '../../assets/illustrations/cof-electrolyte-3d.jpg'

/** Picture and plain-language text of each thrust, by its id in data/research.ts */
const PLAIN: Record<string, { image: string; title: Bi; text: Bi }> = {
  'mxene-mip': {
    image: imgMip,
    title: { zh: '量出血液裡的尿毒素', en: 'Measure uremic toxins in blood' },
    text: {
      zh: '在電極上做出只認得特定分子的「模子」，目標是直接從透析病人的血清量出尿毒素。',
      en: 'Electrodes carrying molecular “moulds” that fit only one target, aiming to read uremic toxins directly in dialysis patients’ serum.',
    },
  },
  'cof-pec': {
    image: imgPhotoelectrode,
    title: { zh: '用光找出癌症標記', en: 'Find cancer markers with light' },
    text: {
      zh: '晶片照到可見光會產生電流，抓到腫瘤標記時電流就下降，目標是不靠抗體也能早期檢測。',
      en: 'A chip that gives a current under visible light, and less of it once a tumor marker is caught — aiming at early detection without antibodies.',
    },
  },
  'cof-battery': {
    image: imgElectrolyte,
    title: { zh: '讓鋰離子在固態電池裡\u200b跑得更快', en: 'Move lithium ions faster in solid\u2060-\u2060state batteries' },
    text: {
      zh: '用孔道整齊的材料當電解質，目標是讓鋰離子快速通過，同時擋住會縮短電池壽命的分子。',
      en: 'Electrolytes with ordered channels, aiming to let lithium ions through quickly while holding back the molecules that shorten battery life.',
    },
  },
}

const NextThrusts: React.FC = () => {
  const { t, to } = useLang()
  return (
    <section className="home-frame pb-28">
      <div className="grid gap-x-5 gap-y-12 md:grid-cols-3">
        {thrusts.map((th, i) => {
          const plain = PLAIN[th.id]
          return (
            <Reveal key={th.id} delay={i * 0.08} y={24}>
              <a href={`${to('/research')}#thrust-${th.id}`} className="group block">
                <span className="block aspect-[16/10] overflow-hidden rounded-card">
                  <img
                    src={plain.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </span>
                <h3 className="t-panel mt-5 text-ios-label">{t(plain.title)}</h3>
                <p className="mt-2 text-ios-label2">{t(plain.text)}</p>
                <p className="mt-3 text-[15px] text-ios-label2">
                  {t(th.title)}
                  {t({ zh: '（', en: ' (' })}
                  {t(THRUST_STATE_LABEL[th.state])}
                  {t({ zh: '）', en: ')' })}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-[17px] text-ios-blue group-hover:underline">
                  {t({ zh: '看這個主軸', en: 'See this thrust' })} <ArrowRight className="h-4 w-4" />
                </span>
              </a>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

export default NextThrusts
