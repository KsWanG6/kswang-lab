/**
 * Scroll and entrance animation primitives, modelled on apple.com product pages:
 * - Reveal: fade + rise + de-blur when an element enters the viewport (once)
 * - ScrollZoom: element grows from ~90% to full size and fades in as it scrolls into view
 * - ParallaxImage: image drifts slower than the page inside a clipped frame
 * - CountUp: number counts up when first visible
 * Everything renders as plain static markup when the visitor prefers reduced motion.
 */
import React, { useEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'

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

export const Reveal: React.FC<RevealProps> = ({ delay = 0, y = 36, margin = '-12%', children, className, ...rest }) => {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className} {...rest}>{children}</div>
  return (
    <motion.div
      className={className}
      // opacity + transform only: both run on the compositor (an animated blur filter repaints every frame)
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: `0px 0px ${margin} 0px` }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...(rest as object)}
    >
      {children}
    </motion.div>
  )
}

export const ScrollZoom: React.FC<{ children: React.ReactNode; className?: string; from?: number }> = ({
  children,
  className,
  from = 0.9,
}) => {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.5'] })
  const scale = useTransform(scrollYProgress, [0, 1], [from, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0.2, 1])
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div ref={ref} className={className} style={{ scale, opacity, transformOrigin: 'center top' }}>
      {children}
    </motion.div>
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
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%'])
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
  const [n, setN] = useState(reduce ? to : 0)
  useEffect(() => {
    if (!inView || reduce) return
    const controls = animate(0, to, { duration, ease: EASE, onUpdate: (v) => setN(Math.round(v)) })
    return () => controls.stop()
  }, [inView, reduce, to, duration])
  return <span ref={ref}>{n}</span>
}

/** Floating "scroll for more" pill; fades out once the visitor starts scrolling */
export const ScrollHint: React.FC<{ label?: string }> = ({ label = 'Scroll for more' }) => {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 120], [1, 0])
  const pointerEvents = useTransform(scrollY, (v) => (v > 120 ? 'none' : 'auto'))
  return (
    <motion.div
      aria-hidden="true"
      className="glass pointer-events-none fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-[15px] font-medium text-ios-label"
      style={{ opacity, pointerEvents }}
    >
      {label}
      <motion.svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={reduce ? undefined : { y: [0, 4, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M6 9l6 6 6-6" />
      </motion.svg>
    </motion.div>
  )
}
