/**
 * How far the visitor has scrolled through a section, as a motion value from 0 to 1.
 *
 * All sections share one scroll listener, and their positions are measured only when the page
 * changes size. Reading them on every scroll event forces a layout per frame, which made fast
 * scrolling stutter. A section that is off screen keeps its value, so it costs nothing.
 */
import React, { useLayoutEffect } from 'react'
import { MotionValue, useMotionValue } from 'motion/react'

interface Tracker {
  measure: () => void
  update: () => void
}

const trackers = new Set<Tracker>()
const updateAll = () => trackers.forEach((t) => t.update())
const measureAll = () => {
  trackers.forEach((t) => t.measure())
  updateAll()
}
let sizes: ResizeObserver | null = null

const add = (t: Tracker) => {
  if (!trackers.size) {
    window.addEventListener('scroll', updateAll, { passive: true })
    window.addEventListener('resize', measureAll)
    sizes = new ResizeObserver(measureAll)
    sizes.observe(document.body)
  }
  trackers.add(t)
  t.measure()
  t.update()
  return () => {
    trackers.delete(t)
    if (trackers.size) return
    window.removeEventListener('scroll', updateAll)
    window.removeEventListener('resize', measureAll)
    sizes?.disconnect()
  }
}

/** Distance from the top of the page, ignoring transforms such as the page's entrance */
const pageTop = (el: HTMLElement) => {
  let y = 0
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop
  return y
}

/**
 * 0 when the section's top is at `from` (a fraction of the screen height, 0 = top edge),
 * 1 when its bottom is at `to`.
 */
export function useSectionProgress(ref: React.RefObject<HTMLElement>, from = 0, to = 1): MotionValue<number> {
  const progress = useMotionValue(0)
  useLayoutEffect(() => {
    let start = 0
    let length = 1
    return add({
      measure: () => {
        const el = ref.current
        if (!el) return
        const top = pageTop(el)
        start = top - from * window.innerHeight
        length = Math.max(1, top + el.offsetHeight - to * window.innerHeight - start)
      },
      update: () => progress.set(Math.min(1, Math.max(0, (window.scrollY - start) / length))),
    })
  }, [ref, from, to, progress])
  return progress
}
