/**
 * ScienceCanvas
 * Plays one schematic animation from scenes.ts, filling its parent (which must be positioned).
 * - Runs only while it is on screen and visible, so hidden scenes cost nothing
 * - A scene with a film plays it underneath and draws only the labels and curves on top
 * - Has a pause button; with reduced motion it shows a single still picture instead
 */
import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useLang } from '../../lib/i18n'
import { BG, SCENES, SceneId } from './scenes'

interface ScienceCanvasProps {
  scene: SceneId
  /** Says whether the scene can be seen, for a parent that fades it out while it stays on screen */
  isShown?: () => boolean
  className?: string
}

/** A scene starts once scrolling has rested this long (ms), so that racing past it costs nothing */
const REST = 140

export const ScienceCanvas: React.FC<ScienceCanvasProps> = ({ scene, isShown, className = '' }) => {
  const reduce = useReducedMotion()
  const { t, lang } = useLang()
  const ref = useRef<HTMLCanvasElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  /** Scene time in seconds, starting just as things begin to happen; survives pausing and language changes */
  const clock = useRef(1.5)
  const [paused, setPaused] = useState(false)
  const { caption, film } = SCENES[scene]

  useEffect(() => {
    const canvas = ref.current
    const c = canvas?.getContext('2d')
    if (!canvas || !c) return
    const { size, still, draw } = SCENES[scene]
    const v = video.current
    let raf = 0
    let last = 0
    let drawn = -1
    let seen = false
    let starting = 0

    const paint = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (film) {
        c.clearRect(0, 0, w, h)
      } else {
        c.fillStyle = BG
        c.fillRect(0, 0, w, h)
      }
      const k = Math.min(w / size[0], h / size[1])
      c.translate((w - size[0] * k) / 2, (h - size[1] * k) / 2)
      c.scale(k, k)
      // Until the film has a picture its poster shows, which is the scene at `still`
      const time = v ? (v.readyState < 2 ? still : v.currentTime) : clock.current
      draw({ c, k, tr: t }, reduce ? still : time)
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      // Cap the step, so returning to the tab does not make the scene jump
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      if (isShown && !isShown()) {
        v?.pause()
        return
      }
      if (v?.paused) {
        // Browsers may refuse to autoplay (e.g. iPhone low-power mode): offer the play button instead
        v.play().catch((e) => e.name === 'NotAllowedError' && setPaused(true))
      }
      clock.current += dt
      // A film has fewer frames than the screen: draw only when it has moved on
      if (v && v.currentTime === drawn) return
      drawn = v ? v.currentTime : drawn
      paint()
    }
    const start = () => {
      starting = 0
      last = performance.now()
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }
    /** Scrolling postpones a scene that has not started; one that runs keeps running */
    const onScroll = () => {
      if (!starting) return
      clearTimeout(starting)
      starting = window.setTimeout(start, REST)
    }
    const sync = () => {
      cancelAnimationFrame(raf)
      clearTimeout(starting)
      starting = 0
      if (!seen || paused || reduce) {
        v?.pause()
        return
      }
      starting = window.setTimeout(start, REST)
    }

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      sync()
    })
    io.observe(canvas)
    window.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(paint)
    ro.observe(canvas)
    paint()
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(starting)
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
      ro.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, lang, paused, reduce, isShown])

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={{ backgroundColor: BG }}>
      {film && reduce ? <img src={film.poster} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
      {film && !reduce ? (
        <video
          ref={video}
          src={film.src}
          poster={film.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      <canvas ref={ref} role="img" aria-label={t(caption)} className="absolute inset-0 h-full w-full" />
      {reduce ? null : (
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-label={paused ? t({ zh: '播放動畫', en: 'Play animation' }) : t({ zh: '暫停動畫', en: 'Pause animation' })}
          className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full text-white hover:opacity-80"
          style={{ backgroundColor: 'rgba(6, 11, 26, 0.72)' }}
        >
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      )}
    </div>
  )
}

/** Animation with its one-sentence explanation underneath, for the research cards */
export const ScienceFigure: React.FC<{ scene: SceneId; className?: string }> = ({ scene, className = '' }) => {
  const { t } = useLang()
  return (
    <figure className={`flex flex-col ${className}`} style={{ backgroundColor: BG }}>
      <div className="relative h-[21rem] md:h-auto md:min-h-[24rem] md:flex-1">
        <ScienceCanvas scene={scene} />
      </div>
      <figcaption className="px-5 pb-5 pt-3 text-sm text-white">
        {t({ zh: '示意動畫：', en: 'Schematic: ' })}
        {t(SCENES[scene].caption)}
      </figcaption>
    </figure>
  )
}
