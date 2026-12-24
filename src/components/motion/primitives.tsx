/**
 * Scroll and entrance animation primitives, modelled on apple.com product pages:
 * - Reveal: fade + rise + de-blur when an element enters the viewport (once)
 * - ParallaxImage: image drifts slower than the page inside a clipped frame
 * - CountUp: number counts up when first visible
 * Everything renders as plain static markup when the visitor prefers reduced motion.
 */
import React, { useEffect, useRef } from 'react'
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useTransform,
} from 'motion/react'
import { useSectionProgress } from '../../hooks/use-section-progress'

/** Apple-like ease: quick start, long soft landing */
export const EASE = [0.16, 1, 0.3, 1] as const

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Seconds to wait before starting (use index * 0.08 to stagger siblings) */
  delay?: number
  /** Rise distance in px */
  y?: number
  /** Bottom viewport margin; '0px' reveals as soon as the top edge appears */
  margin?: string
}

/** One observer per margin, shared by every Reveal on the page */
const observers = new Map<string, IntersectionObserver>()
const onShow = new WeakMap<Element, () => void>()
const whenSeen = (el: Element, margin: string, show: () => void) => {
  let io = observers.get(margin)
  if (!io) {
    io = new IntersectionObserver(
      (entries, self) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          self.unobserve(e.target)
          onShow.get(e.target)?.()
        }),
      { rootMargin: `0px 0px ${margin} 0px` },
    )
    observers.set(margin, io)
  }
  onShow.set(el, show)
  io.observe(el)
  return () => io!.unobserve(el)
}

export const Reveal: React.FC<RevealProps> = ({ delay = 0, y = 36, margin = '-12%', children, className, ...rest }) => {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  // A CSS transition runs outside the main thread, so many cards can enter during a fast scroll.
  // The styles are set by hand: React keeps the starting style below and never touches them again.
  useEffect(() => {
    const el = ref.current
    if (!el || reduce) return
    let end = 0
    const stop = whenSeen(el, margin, () => {
      const timing = `0.9s cubic-bezier(${EASE.join()}) ${delay}s`
      el.style.transition = `opacity ${timing}, transform ${timing}`
      el.style.opacity = '1'
      el.style.transform = 'none'
      // Hand the element back to its own classes (hover effects and the like)
      end = window.setTimeout(() => (el.style.transition = ''), (0.95 + delay) * 1000)
    })
    return () => {
      stop()
      clearTimeout(end)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])
  if (reduce) return <div className={className} {...rest}>{children}</div>
  return (
    <div ref={ref} className={className} {...rest} style={{ opacity: 0, transform: `translateY(${y}px)` }}>
      {children}
    </div>
  )
}

export const ParallaxImage: React.FC<{ src: string; alt: string; className?: string; frameClassName?: string }> = ({
  src,
  alt,
  className = '',
  frameClassName = '',
}) => {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const progress = useSectionProgress(ref, 1, 0)
  const y = useTransform(progress, (p) => `${p * 10 - 5}%`)
  return (
    <div ref={ref} className={`overflow-hidden ${frameClassName}`}>
      <motion.img
        src={src}
        alt={alt}
        decoding="async"
        style={reduce ? undefined : { y, scale: 1.12, willChange: 'transform' }}
        className={className}
      />
    </div>
  )
}

export const CountUp: React.FC<{ to: number; duration?: number }> = ({ to, duration = 1.6 }) => {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  useEffect(() => {
    if (!inView || reduce) return
    // Written straight into the page: a React update per step is not needed for one number
    const controls = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        const n = String(Math.round(v))
        if (ref.current && ref.current.textContent !== n) ref.current.textContent = n
      },
    })
    return () => controls.stop()
  }, [inView, reduce, to, duration])
  return <span ref={ref}>{reduce ? to : 0}</span>
}
