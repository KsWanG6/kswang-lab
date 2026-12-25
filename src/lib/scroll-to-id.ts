/**
 * Moves the page to an element named in the address (/research/#area-sers), leaving the room for
 * the fixed menu that the element asks for with its scroll-mt-28 class.
 */

/** Where the element sits in the page, without the shift of a running entrance animation */
function topOf(el: HTMLElement): number {
  let top = 0
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) top += e.offsetTop + (e === el ? 0 : e.clientTop)
  const wanted = top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0)
  return Math.max(0, Math.min(wanted, document.documentElement.scrollHeight - window.innerHeight))
}

/** The Tab key and screen readers continue from here, as after an ordinary link to a part of a page */
function moveFocus(el: HTMLElement) {
  if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) {
    el.tabIndex = -1
    el.style.outline = 'none'
  }
  el.focus({ preventScroll: true })
}

/** '#area-sers' → 'area-sers' */
const idOf = (hash: string) => {
  try {
    return decodeURIComponent(hash.slice(1))
  } catch {
    return hash.slice(1)
  }
}

let stop = () => {}
/** Ends a scrollToHash that is still settling, e.g. because the visitor went to another page */
export const stopScrolling = () => stop()

/** On the page that is already shown: glide to the element */
export function glideToHash(hash: string) {
  stop()
  const el = document.getElementById(idOf(hash))
  if (!el) return
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: topOf(el), behavior: still ? 'instant' : 'smooth' })
  moveFocus(el)
}

/**
 * On a page that has just appeared: go there at once and stay on the element for a moment, while
 * fonts and pictures above it arrive and move it. Any action of the visitor ends this.
 */
export function scrollToHash(hash: string) {
  stop()
  const id = idOf(hash)
  let found: HTMLElement | null = null
  const align = () => {
    const el = document.getElementById(id)
    if (!el) return
    if (Math.abs(topOf(el) - window.scrollY) > 1) window.scrollTo({ top: topOf(el), behavior: 'instant' })
    if (el !== found) moveFocus(el)
    found = el
  }
  const actions = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  const timer = window.setInterval(align, 100)
  const end = window.setTimeout(() => stop(), 3000)
  stop = () => {
    clearInterval(timer)
    clearTimeout(end)
    actions.forEach((a) => window.removeEventListener(a, stop))
    stop = () => {}
  }
  actions.forEach((a) => window.addEventListener(a, stop, { passive: true }))
  align()
}
