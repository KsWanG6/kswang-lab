/**
 * HoverBounce
 * A reusable wrapper that adds spring-like scale "bounce" on hover/focus/press using Motion One.
 * - FIX: Always provide numeric keyframes [from, to] so spring() never sees undefined keyframes.
 * - Tracks current scale in a ref to build reliable from/to pairs.
 * - Accessible: triggers on keyboard focus as well.
 * - Press feedback: slight compress on pointer down.
 * - Respects reduced motion preference.
 */

import React, { useEffect, useMemo, useRef } from 'react'
import { animate, spring } from 'motion'

/** Props for HoverBounce */
export interface HoverBounceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Target hover scale (e.g., 1.03 means +3%) */
  scale?: number
  /** Spring stiffness (higher = snappier) */
  stiffness?: number
  /** Spring damping (lower = bouncier) */
  damping?: number
  /** Spring mass (affects wobble period) */
  mass?: number
}

/**
 * HoverBounce
 * Wrap any block/card to get a subtle springy scale on hover/focus and press feedback.
 * Implementation details:
 * - Provide explicit keyframes [from, to] to the Motion animate() to avoid spring() receiving undefined keyframes.
 * - Keep current scale in a ref, and update it when each animation completes.
 */
const HoverBounce: React.FC<HoverBounceProps> = ({
  scale = 1.03,
  stiffness = 380,
  damping = 22,
  mass = 0.5,
  className = '',
  style,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onPointerDown,
  onPointerUp,
  children,
  ...rest
}) => {
  /** Host element ref */
  const ref = useRef<HTMLDivElement | null>(null)
  /** Track current animation to cancel when state changes */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const animRef = useRef<any | null>(null)
  /** Track current numeric scale to always have a valid "from" */
  const currentScaleRef = useRef<number>(1)

  /** Reduced motion preference */
  const prefersReduced = useMemo(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  /**
   * Cancel running animation safely (handle Motion/WA API differences)
   */
  const cancelAnim = () => {
    if (!animRef.current) return
    try {
      if (typeof animRef.current.cancel === 'function') {
        animRef.current.cancel()
      } else if (typeof animRef.current.stop === 'function') {
        animRef.current.stop()
      } else if (typeof animRef.current.pause === 'function') {
        animRef.current.pause()
      }
    } catch {
      /* noop */
    } finally {
      animRef.current = null
    }
  }

  /**
   * Animate from current scale to target scale using explicit keyframes.
   * Ensures spring() receives valid keyframes, preventing "reading '0'" errors.
   */
  const animateTo = (target: number) => {
    if (!ref.current) return
    const from = currentScaleRef.current
    // Avoid redundant animations
    if (Math.abs(from - target) < 0.0001) return

    cancelAnim()
    try {
      animRef.current = animate(
        ref.current,
        { scale: [from, target] },
        prefersReduced
          ? { duration: 0.12, easing: 'linear' }
          : { easing: spring({ stiffness, damping, mass }) }
      )
      // Update current scale when finished (best-effort)
      void animRef.current.finished?.then?.(() => {
        currentScaleRef.current = target
      })
    } catch {
      // Fallback: simple linear animation
      animRef.current = animate(ref.current, { scale: [from, target] }, { duration: 0.15, easing: 'ease-out' })
      void animRef.current.finished?.then?.(() => {
        currentScaleRef.current = target
      })
    }
  }

  /** Cleanup on unmount */
  useEffect(() => {
    return () => cancelAnim()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Handlers with external callbacks preserved */
  const handleEnter: React.MouseEventHandler<HTMLDivElement> = (e) => {
    onMouseEnter?.(e)
    animateTo(scale)
  }
  const handleLeave: React.MouseEventHandler<HTMLDivElement> = (e) => {
    onMouseLeave?.(e)
    animateTo(1)
  }
  const handleFocus: React.FocusEventHandler<HTMLDivElement> = (e) => {
    onFocus?.(e)
    animateTo(scale)
  }
  const handleBlur: React.FocusEventHandler<HTMLDivElement> = (e) => {
    onBlur?.(e)
    animateTo(1)
  }
  const handlePointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    onPointerDown?.(e)
    // Compress slightly on press
    const pressTarget = Math.min(currentScaleRef.current, 0.985)
    animateTo(pressTarget)
  }
  const handlePointerUp: React.PointerEventHandler<HTMLDivElement> = (e) => {
    onPointerUp?.(e)
    animateTo(scale)
  }

  return (
    <div
      ref={ref}
      className={[
        // GPU hint and smoothness
        'will-change-transform transform-gpu',
        // keep subtle transition for reduced motion and initial snap
        'transition-transform',
        className,
      ].join(' ')}
      style={style}
      tabIndex={0}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      {...rest}
    >
      {children}
    </div>
  )
}

export default HoverBounce
