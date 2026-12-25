/**
 * Scroll-driven scenes for the home page, modelled on apple.com product pages:
 *  1. HeroZoom      – headline, then a framed image expands to full bleed as you scroll
 *  2. ScrubStatement – a statement whose words light up one by one with scroll
 *  3. ThemeChapters – a pinned stage that cross-fades between the three research themes
 *  4. StatsRow      – counted-up publication numbers
 * With reduced motion every scene collapses to plain static content.
 */
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import {
  motion,
  MotionValue,
  transform,
  useReducedMotion,
  useTransform,
} from 'motion/react'
import { stats } from '../../data/stats'
import { useLang } from '../../lib/i18n'
import { useSectionProgress } from '../../hooks/use-section-progress'
import { CountUp, EASE, Reveal } from '../motion/primitives'
import { ScienceCanvas } from '../science/ScienceCanvas'
import type { SceneId } from '../science/scenes'


/**
 * Scroll-linked value computed in JS. A plain `useTransform(p, [a, b], [x, y])` can be handed to the
 * browser's native scroll timeline, which drifted out of sync with the other values on this page;
 * the function form always runs on the main thread, so every value reads the same progress.
 */
function useMap<T extends number | string>(p: MotionValue<number>, input: number[], output: T[]) {
  return useTransform(p, (v) => transform(v, input, output as never) as T)
}

/**
 * Where the framed hero picture starts, in % of the screen height: 54%, or lower when the text above
 * needs more room (phones, short windows). With almost no room left the picture starts hidden (94%)
 * and appears on scroll.
 */
function usePictureTop(text: React.RefObject<HTMLElement>, stage: React.RefObject<HTMLElement>) {
  const [top, setTop] = useState(54)
  useLayoutEffect(() => {
    if (!text.current || !stage.current) return
    const measure = () => {
      if (!text.current || !stage.current) return
      const needed = ((text.current.offsetHeight + 28) / stage.current.offsetHeight) * 100
      setTop(needed > 82 ? 94 : Math.max(54, needed))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(text.current)
    ro.observe(stage.current)
    return () => ro.disconnect()
  }, [text, stage])
  return top
}

/* ------------------------------------------------------------------ */
/* 1. Hero zoom                                                        */
/* ------------------------------------------------------------------ */

interface HeroZoomProps {
  image: string
  /** Upright version of the same picture, for phones */
  imageTall: string
}

/**
 * Browsers that can tie CSS animations to the scroll position run the hero from ios27.css (.zoom-*).
 * On an iPhone the scripted version updated only every tenth of a second while Safari's address bar
 * slid away, exactly when this scene plays; the CSS version runs outside the page's own thread.
 * The values below and the keyframes describe the same movement: change both together.
 */
const CSS_ZOOM = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()') && CSS.supports('animation-range: 0 44vh')

export const HeroZoom: React.FC<HeroZoomProps> = ({ image, imageTall }) => {
  const reduce = useReducedMotion()
  const { t, to } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const p = useSectionProgress(ref, 0, 1, CSS_ZOOM)

  const text = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const top = usePictureTop(text, stage)

  const titleOpacity = useMap(p, [0, 0.25], [1, 0])
  const titleY = useMap(p, [0, 0.25], [0, -70])
  const frame = useMap<number>(p, [0, 0.55], [1, 0])
  const imgScale = useMap(p, [0, 0.55], [1.18, 1])
  // The frame starts in the lower half of the screen: move the picture down, so it shows the hot spots
  const imgY = useMap(p, [0, 0.55], ['17%', '0%'])
  const capOpacity = useMap(p, [0.4, 0.65], [0, 1])
  const capY = useMap(p, [0.4, 0.65], [30, 0])

  const heading = (
    <>
      <h1 lang="en" className="t-hero whitespace-nowrap text-ios-label">
        KSWang Lab
      </h1>
      <p className="t-phrases mx-auto mt-4 max-w-2xl text-[17px] font-semibold leading-snug text-ios-label md:text-[21px]">
        {t({
          zh: '明志科技大學材料工程系 王冠勛博士實驗室',
          en: 'Dr. Kuan-Syun Wang’s group at Ming Chi University of Technology, Taiwan',
        })}
      </p>
      <p className="t-lead t-phrases mx-auto mt-2 max-w-2xl text-ios-label2">
        {t({
          zh: '開發能偵測生物分子\u200b與環境汙染物的\u200b感測晶片與奈米材料。',
          en: 'Sensor chips and nanomaterials that detect biomolecules and environmental pollutants.',
        })}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 text-[17px] text-ios-blue md:gap-x-6 md:text-[19px]">
        <a href={to('/research')} className="hover:underline">
          {t({ zh: '看研究', en: 'Research' })} &rsaquo;
        </a>
        <a href={to('/join/undergrad')} className="hover:underline">
          {t({ zh: '加入實驗室', en: 'Join the lab' })} &rsaquo;
        </a>
        <a href={to('/industry')} className="hover:underline">
          {t({ zh: '產學合作', en: 'Collaborate' })} &rsaquo;
        </a>
      </div>
    </>
  )

  if (reduce) {
    return (
      <section className="container mx-auto px-4 pt-32 pb-10 text-center">
        {heading}
        <img src={image} alt="" className="mt-10 h-80 w-full rounded-card object-cover" />
      </section>
    )
  }

  return (
    <section ref={ref} className="relative h-[180vh]">
      <div ref={stage} className="sticky top-0 h-screen overflow-hidden" style={{ '--zoom-top': `${top}%` } as React.CSSProperties}>
        <motion.div
          ref={text}
          className="zoom-title absolute inset-x-0 top-0 z-10 px-4 pt-[min(8rem,26vh)] text-center"
          style={{ opacity: titleOpacity, y: titleY, willChange: 'transform, opacity' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.05 }}
          >
            {heading}
          </motion.div>
        </motion.div>

        <div className="absolute inset-0">
          <picture>
            <source media="(max-aspect-ratio: 3/4)" srcSet={imageTall} />
            <motion.img
              src={image}
              alt=""
              {...{ fetchpriority: 'high' }}
              className="zoom-picture h-full w-full object-cover"
              style={{ y: imgY, scale: imgScale, willChange: 'transform' }}
            />
          </picture>
          <motion.div className="zoom-shade absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" style={{ opacity: capOpacity }} />
          <motion.div
            className="zoom-caption absolute inset-x-0 bottom-[12%] px-6 text-center text-white"
            style={{ opacity: capOpacity, y: capY, willChange: 'transform, opacity' }}
          >
            <p className="t-chapter">
              <span className="inline-block">{t({ zh: '看見肉眼', en: 'Detect what is' })}</span>
              {t({ zh: '', en: ' ' })}
              <span className="inline-block">{t({ zh: '看不見的分子。', en: 'too small to see.' })}</span>
            </p>
            <p className="mt-3 text-lg md:text-xl text-white/80">
              {t({ zh: 'SERS · 電化學感測 · 奈米材料', en: 'SERS · Electrochemical sensing · Nanomaterials' })}
            </p>
          </motion.div>
        </div>
        <PictureFrame size={frame} top={top} />
      </div>
    </section>
  )
}

/** Insets of the picture at the start, in % of the stage (the top one is measured) */
const SIDE = 10
const BOTTOM = 6

/**
 * The page-coloured frame around the hero picture: four panels and four round corners that slide
 * outwards as `size` goes from 1 to 0. It looks like a clip-path that opens up, but animating a
 * clip-path makes Safari redraw the whole picture on every frame; these parts are only moved.
 */
const PictureFrame: React.FC<{ size: MotionValue<number>; top: number }> = ({ size, top }) => {
  const parts = [
    { name: 'top', panel: (s: number) => `translate3d(0, ${top * s - 100}%, 0)`, x: SIDE, y: top, corner: '-left-px -top-px', origin: '1px 1px', at: '100% 100%' },
    { name: 'right', panel: (s: number) => `translate3d(${100 - SIDE * s}%, 0, 0)`, x: -SIDE, y: top, corner: '-right-px -top-px', origin: '38px 1px', at: '0% 100%' },
    { name: 'bottom', panel: (s: number) => `translate3d(0, ${100 - BOTTOM * s}%, 0)`, x: -SIDE, y: -BOTTOM, corner: '-bottom-px -right-px', origin: '38px 38px', at: '0% 0%' },
    { name: 'left', panel: (s: number) => `translate3d(${SIDE * s - 100}%, 0, 0)`, x: SIDE, y: -BOTTOM, corner: '-bottom-px -left-px', origin: '1px 38px', at: '100% 0%' },
  ]
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {parts.map((part) => (
        <FramePart key={part.corner} size={size} {...part} />
      ))}
    </div>
  )
}

interface FramePartProps {
  /** The side of the panel; its corner is the next one clockwise, starting at the top left */
  name: string
  size: MotionValue<number>
  panel: (s: number) => string
  x: number
  y: number
  corner: string
  origin: string
  at: string
}

const FramePart: React.FC<FramePartProps> = ({ name, size, panel, x, y, corner, origin, at }) => {
  const panelMove = useTransform(size, panel)
  const cornerMove = useTransform(size, (s) => `translate3d(${x * s}%, ${y * s}%, 0)`)
  return (
    <>
      <motion.div className={`zoom-${name} absolute inset-0 bg-ios-grouped`} style={{ transform: panelMove, willChange: 'transform' }} />
      <motion.div className={`zoom-${name}-corner absolute inset-0`} style={{ transform: cornerMove, willChange: 'transform' }}>
        <motion.div
          className={`zoom-round absolute h-[39px] w-[39px] ${corner}`}
          style={{
            scale: size,
            transformOrigin: origin,
            willChange: 'transform',
            background: `radial-gradient(circle at ${at}, transparent 37.5px, var(--backgrounds-grouped-primary) 38px)`,
          }}
        />
      </motion.div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Word-by-word statement                                           */
/* ------------------------------------------------------------------ */

const Word: React.FC<{ word: string; p: MotionValue<number>; start: number; end: number; spaced?: boolean }> = ({
  word,
  p,
  start,
  end,
  spaced = true,
}) => {
  // The colour is faded instead of the opacity: Safari gives every see-through word a layer of its
  // own, and two dozen of them slowed down the whole top of the page
  const color = useTransform(p, (v) => {
    const shown = Math.round(transform(v, [start, end], [18, 100]))
    return shown === 100 ? 'var(--labels-primary)' : `color-mix(in srgb, var(--labels-primary) ${shown}%, transparent)`
  })
  return (
    <motion.span style={{ color }} className="inline-block">
      {word}
      {spaced ? '\u00a0' : null}
    </motion.span>
  )
}

export const ScrubStatement: React.FC<{ text: string }> = ({ text }) => {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const p = useSectionProgress(ref, 0.8, 0.9)
  // Spaced languages scrub word by word; Chinese scrubs character by character, and its lines break
  // only where the text has a | mark, so no term is split
  const spaced = text.includes(' ')
  const phrases = spaced ? text.split(' ').map((w) => [w]) : text.split('|').map((x) => x.match(/——|./gu) ?? [])
  const count = phrases.flat().length
  let n = 0

  if (reduce) {
    return (
      <section className="home-frame py-24">
        <p className="t-statement text-ios-label">
          {text.split('|').map((x) => (
            <span key={x} className={spaced ? undefined : 'inline-block'}>{x}</span>
          ))}
        </p>
      </section>
    )
  }

  return (
    <section ref={ref} className="relative h-[112vh]">
      <div className="sticky top-[14vh] flex h-[72vh] items-center">
        <div className="home-frame">
          <p className="t-statement text-ios-label">
            {phrases.map((phrase, k) => (
              <span key={k} className="inline-block">
                {phrase.map((w) => {
                  const i = n++
                  return (
                    <Word key={i} word={w} spaced={spaced} p={p} start={0.05 + (i / count) * 0.7} end={0.05 + ((i + 1) / count) * 0.7} />
                  )
                })}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Pinned theme chapters                                            */
/* ------------------------------------------------------------------ */

export interface Chapter {
  title: string
  description: string
  /** Schematic animation (components/science/scenes.ts) or a picture */
  scene?: SceneId
  image?: string
  /** Where 'Explore the research' leads, e.g. '#area-sers' on the research page */
  anchor: string
}

const ChapterArt: React.FC<{ chapter: Chapter; drift?: MotionValue<number>; isShown?: () => boolean }> = ({ chapter, drift, isShown }) =>
  chapter.scene ? (
    <ScienceCanvas scene={chapter.scene} isShown={isShown} className="rounded-card" />
  ) : (
    <div className="absolute inset-0 overflow-hidden rounded-card">
      <motion.img src={chapter.image} alt="" decoding="async" className="h-full w-full object-cover" style={{ scale: drift, willChange: 'transform' }} />
    </div>
  )

const ExploreLink: React.FC<{ anchor: string }> = ({ anchor }) => {
  const { t, to } = useLang()
  return (
    <a href={to('/research') + anchor} className="mt-5 inline-block text-[19px] text-ios-blue hover:underline">
      {t({ zh: '看研究內容', en: 'Explore the research' })} &rsaquo;
    </a>
  )
}

const ChapterView: React.FC<{
  chapter: Chapter
  index: number
  count: number
  p: MotionValue<number>
}> = ({ chapter, index, count, p }) => {
  const seg = 1 / count
  const s = index * seg
  const e = s + seg
  const first = index === 0
  const last = index === count - 1
  // Scroll-linked inputs must stay inside [0, 1] and increase, so the first and last chapters
  // simply omit their fade-in / fade-out points.
  const steps = (inA: number, inB: number, outA: number, outB: number) => [
    ...(first ? [0] : [s + inA, s + inB]),
    ...(last ? [1] : [e + outA, e + outB]),
  ]
  const values = (before: number, shown: number, after: number) => [
    ...(first ? [shown] : [before, shown]),
    ...(last ? [shown] : [shown, after]),
  ]
  // The new picture covers the old one before that fades; the old text is gone before the new one comes
  const artOpacity = useMap(p, steps(-0.05, 0, 0, 0.03), values(0, 1, 0))
  const textSteps = steps(0, 0.045, -0.055, -0.01)
  const textOpacity = useMap(p, textSteps, values(0, 1, 0))
  const y = useMap(p, textSteps, values(28, 0, -28))
  const drift = useMap<number>(p, [s, e], [1.16, 1])
  const pointerEvents = useTransform(textOpacity, (o) => (o > 0.5 ? 'auto' : 'none'))
  // The pictures of the other chapters stay painted at opacity 0: taking them out would make the
  // browser decode and draw them at the very moment they appear. Their text is taken out, so that
  // it cannot be selected or reached with the keyboard while it is not on show.
  const visibility = useTransform(textOpacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))
  // The film chapter has a button of its own, so its picture is taken out as well
  const filmVisibility = useTransform(artOpacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))
  const isShown = useCallback(() => artOpacity.get() > 0.01, [artOpacity])

  return (
    <motion.div
      className="chapter-view"
      style={{ pointerEvents }}
    >
      <div className="home-frame chapter-stage">
        <motion.div style={{ opacity: textOpacity, y, visibility, willChange: 'transform, opacity' }}>
          <h2 className="t-chapter text-ios-label">
            {chapter.title}
          </h2>
          <p className="t-lead mt-4 text-ios-label2">
            {chapter.description}
          </p>
          <ExploreLink anchor={chapter.anchor} />
        </motion.div>
        <motion.div className="chapter-art" style={{ opacity: artOpacity, visibility: chapter.scene ? filmVisibility : 'visible', willChange: 'opacity' }}>
          <ChapterArt chapter={chapter} drift={drift} isShown={isShown} />
        </motion.div>
      </div>
    </motion.div>
  )
}

export const ThemeChapters: React.FC<{ chapters: Chapter[] }> = ({ chapters }) => {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const p = useSectionProgress(ref)

  if (reduce) {
    return (
      <section className="space-y-16 py-16">
        {chapters.map((c) => (
          <div key={c.title} className="home-frame chapter-stage">
            <div>
              <h2 className="t-chapter text-ios-label">{c.title}</h2>
              <p className="t-lead mt-4 text-ios-label2">{c.description}</p>
              <ExploreLink anchor={c.anchor} />
            </div>
            <div className="chapter-art">
              <ChapterArt chapter={c} />
            </div>
          </div>
        ))}
      </section>
    )
  }

  return (
    <section ref={ref} className="relative" style={{ height: `${chapters.length * 80 + 40}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        {chapters.map((c, i) => (
          <ChapterView key={c.title} chapter={c} index={i} count={chapters.length} p={p} />
        ))}
        <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2" aria-hidden="true">
          {chapters.map((c, i) => (
            <Dot key={c.title} index={i} count={chapters.length} p={p} />
          ))}
        </div>
      </div>
    </section>
  )
}

const Dot: React.FC<{ index: number; count: number; p: MotionValue<number> }> = ({ index, count, p }) => {
  const s = index / count
  const e = (index + 1) / count
  const first = index === 0
  const last = index === count - 1
  const input = [
    ...(first ? [0] : [s - 0.02, s + 0.03]),
    ...(last ? [1] : [e - 0.03, e + 0.02]),
  ]
  // scaleX instead of width: width changes force a page layout on every scroll frame
  const sx = useMap(p, input, [...(first ? [1] : [0.29, 1]), ...(last ? [1] : [1, 0.29])])
  const o = useMap(p, input, [...(first ? [1] : [0.25, 1]), ...(last ? [1] : [1, 0.25])])
  return <motion.span className="h-2 w-7 rounded-full bg-ios-label" style={{ scaleX: sx, opacity: o }} />
}

/* ------------------------------------------------------------------ */
/* 4. Stats                                                            */
/* ------------------------------------------------------------------ */

export const StatsRow: React.FC = () => {
  const { t, to } = useLang()
  return (
  <section className="home-frame pb-8 pt-16 md:pt-24">
    <Reveal>
      <h2 className="t-chapter text-ios-label">{t({ zh: '王冠勛博士\u200b參與的研究成果', en: 'Dr. Wang’s record so far' })}</h2>
      <p className="t-lead mt-4 max-w-2xl text-ios-label2">
        {t({
          zh: '實驗室正在籌組第一批成員。這些成果來自王冠勛博士與多個研究團隊的合作。',
          en: 'The lab is now gathering its first members. This work was done together with several research groups.',
        })}
      </p>
    </Reveal>
    <div className="mt-10 grid grid-cols-3 gap-4">
      {[
        [stats.papers, t({ zh: `SCI 期刊論文|（${stats.firstYear}\u2060–\u2060${stats.lastYear}）`, en: `SCI journal papers, |${stats.firstYear}\u2060–\u2060${stats.lastYear}` })],
        [stats.hIndex, 'h-index'],
        [stats.patents, t({ zh: '中華民國|發明專利', en: 'Taiwan invention patents' })],
      ].map(([n, label], i) => (
        <Reveal key={String(label)} delay={i * 0.12}>
          <p className="text-5xl md:text-8xl font-bold tracking-[-0.04em] text-ios-label tabular-nums">
            <CountUp to={Number(n)} />
          </p>
          <p className="mt-2 text-sm text-ios-label2 md:text-lg">
            {/* | marks where a narrow column may start a new line */}
            {String(label).split('|').map((x) => (
              <span key={x} className="inline-block whitespace-pre-wrap">{x}</span>
            ))}
          </p>
        </Reveal>
      ))}
    </div>
    <a href={to('/publications')} className="mt-8 inline-block text-[19px] text-ios-blue hover:underline">
      {t({ zh: '看論文、專利與獲獎', en: 'See papers, patents and awards' })} &rsaquo;
    </a>
  </section>
  )
}
