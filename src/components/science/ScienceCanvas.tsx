/**
 * ScienceCanvas
 * Plays one schematic animation from scenes.ts, filling its parent (which must be positioned).
 * - Runs only while it is on screen and visible, so hidden scenes cost nothing
 * - Has a pause button; with reduced motion it shows a single still picture instead
 */
import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useLang } from '../../lib/i18n'
import { BG, SCENES, SceneId } from './scenes'

export const ScienceCanvas: React.FC<{ scene: SceneId; className?: string }> = ({ scene, className = '' }) => {
  const reduce = useReducedMotion()
  const { t, lang } = useLang()
  const ref = useRef<HTMLCanvasElement>(null)
  /** Scene time in seconds, starting just as things begin to happen; survives pausing and language changes */
  const clock = useRef(1.5)
  const [paused, setPaused] = useState(false)
  const { caption } = SCENES[scene]

  useEffect(() => {
    const canvas = ref.current
    const c = canvas?.getContext('2d')
    if (!canvas || !c) return
    const { size, still, draw } = SCENES[scene]
    let raf = 0
    let last = 0
    let seen = false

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
      c.fillStyle = BG
      c.fillRect(0, 0, w, h)
      const k = Math.min(w / size[0], h / size[1])
      c.translate((w - size[0] * k) / 2, (h - size[1] * k) / 2)
      c.scale(k, k)
      draw({ c, k, tr: t }, reduce ? still : clock.current)
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      // Cap the step, so returning to the tab does not make the scene jump
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      // Home chapters that are faded out stay in the viewport but are visibility: hidden
      if (getComputedStyle(canvas).visibility === 'hidden') return
      clock.current += dt
      paint()
    }
    const sync = () => {
      cancelAnimationFrame(raf)
      if (!seen || paused || reduce) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      sync()
    })
    io.observe(canvas)
    const ro = new ResizeObserver(paint)
    ro.observe(canvas)
    paint()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, lang, paused, reduce])

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={{ backgroundColor: BG }}>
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
