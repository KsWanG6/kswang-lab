/**
 * Schematic science animations, drawn on a 2D canvas (see ScienceCanvas.tsx).
 *
 * Each scene is a pure function of time: draw(p, s) paints the frame at second `s`. Nothing is
 * stored between frames, so a scene can be paused, resumed or shown as one still picture
 * (`still`) for visitors who prefer reduced motion.
 *
 * Scenes are drawn in their own units (`size`), scaled to fit and centred. Backgrounds, electrodes
 * and beams run past those bounds, so a scene fills a wide or a tall frame alike.
 * They are schematics: sizes, speeds and curves are illustrative, not measured data.
 */
import type { T } from '../../lib/i18n'
import sersFilm from '../../assets/films/sers.mp4'
import sersPoster from '../../assets/films/sers.jpg'

export type SceneId = 'sers' | 'sers3d' | 'nanoislands' | 'dendrimer' | 'mip' | 'pec' | 'ion'

/** What a scene gets to draw with */
export interface Pen {
  c: CanvasRenderingContext2D
  /** Screen pixels per scene unit; labels use it to stay readable on small screens */
  k: number
  tr: (v: T) => string
}

export interface Scene {
  size: [number, number]
  /** Second shown when motion is reduced */
  still: number
  caption: T
  /** Rendered film shown behind the drawing; `s` is then the film's own time. The poster is its frame at `still` */
  film?: { src: string; poster: string }
  draw: (p: Pen, s: number) => void
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export const BG = '#0a1124'
const PANEL = '#111c36'
const INK = '#dfe8fb'
const CYAN = '#5fd6ee'
const GREEN = '#4be08a'
const GOLD = '#f2b632'
const VIOLET = '#a98bff'
const FAR = 2000
const TAU = Math.PI * 2

const clamp = (v: number) => Math.min(1, Math.max(0, v))
/** 0→1 between seconds a and b, eased */
const ramp = (s: number, a: number, b: number) => {
  const x = clamp((s - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const mix = (a: number, b: number, x: number) => a + (b - a) * x
/** Repeatable pseudo-random number in [0, 1) */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}
/** Smooth thermal-looking wander, in about [-1, 1] */
const drift = (i: number, s: number) =>
  (Math.sin(s * (0.7 + rnd(i) * 0.5) + i * 5) + Math.sin(s * (1.3 + rnd(i + 9) * 0.6) + i * 2.3)) / 2

const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient) => {
  c.beginPath()
  c.arc(x, y, Math.max(0, r), 0, TAU)
  c.fillStyle = fill
  c.fill()
}

const goldBall = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  if (r < 0.5) return
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r)
  g.addColorStop(0, '#ffe9a8')
  g.addColorStop(0.45, GOLD)
  g.addColorStop(1, '#8a5a0c')
  disc(c, x, y, r, g)
}

const glow = (c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) => {
  if (a <= 0.01) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(${rgb},${a})`)
  g.addColorStop(1, `rgba(${rgb},0)`)
  disc(c, x, y, r, g)
}

const hexPath = (c: CanvasRenderingContext2D, x: number, y: number, r: number, turn = 0) => {
  c.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = turn + (i * TAU) / 6 + Math.PI / 6
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  c.closePath()
}

const label = (
  { c, k }: Pen,
  text: string,
  x: number,
  y: number,
  color = INK,
  align: CanvasTextAlign = 'left',
  size = 13,
  /** Symbols inside a particle scale with it; every other label stays at 12 real pixels or more */
  inside = false,
) => {
  c.font = `600 ${inside ? size : Math.max(size, 12 / k)}px "SF Pro Text", -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif`
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(text, x, y)
}

/** Read-out panel with a curve: f maps 0…1 across to 0…1 up; `to` stops the curve early */
const readout = (
  p: Pen,
  [x, y, w, h]: [number, number, number, number],
  title: string,
  f: (u: number) => number,
  color: string,
  to = 1,
) => {
  const { c } = p
  c.fillStyle = PANEL
  c.beginPath()
  c.roundRect(x, y, w, h, 10)
  c.fill()
  label(p, title, x + 10, y + 14, INK, 'left', 12)
  const top = y + 30
  const base = y + h - 10
  c.beginPath()
  const n = 120
  for (let i = 0; i <= n * to; i++) {
    const u = i / n
    c[i ? 'lineTo' : 'moveTo'](x + 10 + u * (w - 20), base - f(u) * (base - top))
  }
  c.strokeStyle = color
  c.lineWidth = 2
  c.lineJoin = 'round'
  c.stroke()
}

const peak = (u: number, at: number, width: number) => Math.exp(-(((u - at) / width) ** 2))

/* ------------------------------------------------------------------ */
/* SERS: molecules in the gaps between gold particles light up          */
/* ------------------------------------------------------------------ */

const sers: Scene = {
  size: [480, 300],
  still: 7,
  caption: {
    zh: '分子落入金奈米粒子之間的「熱點」，拉曼訊號才大幅增強。',
    en: 'Raman signal jumps only once molecules settle into the hot spots between gold nanoparticles.',
  },
  draw: (p, time) => {
    const { c, tr } = p
    const s = time % 12
    const STEP = 74
    const R = 33
    const Y = 222
    const MID = 277
    // Each molecule wanders, settles into one gap, and is washed off before the loop repeats
    const mols = [0, 1, -1].map((g, i) => {
      const inn = ramp(s, 1.6 + i * 1.1, 3.4 + i * 1.1) * (1 - ramp(s, 10, 11.6))
      const gx = MID + g * STEP
      const fx = gx + (i - 1) * 50 + drift(i, time) * 34
      const fy = 118 + i * 12 + drift(i + 4, time) * 22
      return { gx, inn, x: mix(fx, gx, inn), y: mix(fy, Y - 24, inn), turn: time * 0.6 * (1 - inn) + i }
    })
    const signal = mols.reduce((a, m) => a + m.inn ** 3, 0) / 3

    c.fillStyle = '#131d38'
    c.fillRect(-FAR, Y + R, FAR * 2, FAR)

    // Laser: always on, so the flat spectrum at the start really means "no molecule, no signal"
    const lx = (y: number) => MID + (Y - 20 - y) * 0.42
    c.beginPath()
    c.moveTo(lx(-FAR) - 24, -FAR)
    c.lineTo(lx(-FAR) + 24, -FAR)
    c.lineTo(MID + 74, Y - 6)
    c.lineTo(MID - 74, Y - 6)
    c.closePath()
    c.fillStyle = 'rgba(60,230,120,0.16)'
    c.fill()
    c.beginPath()
    c.moveTo(lx(-FAR), -FAR)
    c.lineTo(MID, Y - 20)
    c.strokeStyle = 'rgba(110,255,160,0.75)'
    c.lineWidth = 4
    c.stroke()

    mols.forEach((m) => glow(c, m.gx, Y - 16, 44, '90,255,150', 0.22 + m.inn * 0.6))
    for (let i = -30; i <= 30; i++) goldBall(c, MID + (i + 0.5) * STEP, Y, R)

    // Scattered light: red-shifted from the green laser, so drawn amber
    mols.forEach((m, i) => {
      for (let j = 0; j < 3; j++) {
        const u = (time * 0.55 + j / 3 + i * 0.13) % 1
        c.beginPath()
        c.arc(m.gx, Y - 24, 14 + u * 92, -Math.PI * 0.86, -Math.PI * 0.6)
        c.strokeStyle = `rgba(255,190,90,${(1 - u) * m.inn ** 3 * 0.85})`
        c.lineWidth = 2.5
        c.stroke()
      }
    })

    const molecule = (x: number, y: number, turn: number) => {
      hexPath(c, x, y, 8, turn)
      c.fillStyle = '#0c3b3f'
      c.fill()
      c.strokeStyle = '#7ff5df'
      c.lineWidth = 2.2
      c.stroke()
      disc(c, x + Math.cos(turn - Math.PI / 2) * 13, y + Math.sin(turn - Math.PI / 2) * 13, 3.6, '#ff7a90')
    }
    mols.forEach((m) => molecule(m.x, m.y, m.turn * (1 - m.inn)))

    readout(
      p,
      [16, 16, 186, 104],
      tr({ zh: '拉曼光譜', en: 'Raman spectrum' }),
      (u) =>
        0.05 +
        0.012 * Math.sin(u * 90 + time * 9) +
        signal *
          (0.5 * peak(u, 0.16, 0.022) + 0.3 * peak(u, 0.34, 0.025) + 0.85 * peak(u, 0.52, 0.02) + 0.4 * peak(u, 0.64, 0.022) + 0.62 * peak(u, 0.84, 0.022)),
      CYAN,
    )
    label(p, tr({ zh: '雷射', en: 'Laser' }), lx(60) + 22, 60, '#8dffb4')
    label(p, tr({ zh: '熱點', en: 'Hot spots' }), MID, Y + R + 20, '#8dffb4', 'center')
    label(p, tr({ zh: '金奈米粒子', en: 'Au nanoparticles' }), 24, Y + R + 20, GOLD)
  },
}

/** Position of a Raman shift (cm⁻¹) on the read-out, which spans 600–1800 cm⁻¹ */
const shift = (cm: number) => (cm - 600) / 1200
/**
 * SERS bands of 4-mercaptobenzoic acid, the molecule in the film: [cm⁻¹, height]. The two ring modes
 * near 1080 and 1590 dominate. Positions are typical values; heights and widths are illustrative.
 */
const MBA: [number, number][] = [[845, 0.1], [1080, 0.7], [1180, 0.12], [1400, 0.14], [1590, 0.66]]

/**
 * The same story as a Blender film (scripts/blender/sers.py) with the spectrum and labels drawn live
 * on top. The timing of `signal` mirrors settled() in that script: change both together.
 */
const sers3d: Scene = {
  size: [480, 300],
  still: 5,
  caption: sers.caption,
  film: { src: sersFilm, poster: sersPoster },
  draw: (p, s) => {
    const { c, k, tr } = p
    const signal =
      [0, 1, 2].reduce((a, i) => a + (ramp(s, 0.8 + i * 0.8, 2.4 + i * 0.8) * (1 - ramp(s, 6.4, 7.8))) ** 3, 0) / 3
    readout(
      p,
      [16, 12, 176, 102],
      // The unit does not fit beside the title on phones
      tr({ zh: 'SERS 光譜', en: 'SERS spectrum' }) + (k > 0.85 ? ' (cm⁻¹)' : ''),
      (u) => 0.05 + 0.012 * Math.sin(u * 90 + s * 9) + signal * MBA.reduce((a, [cm, h]) => a + h * peak(u, shift(cm), 0.014), 0),
      CYAN,
    )
    c.globalAlpha = signal
    for (const cm of [1080, 1590]) label(p, String(cm), 26 + shift(cm) * 156, 47, CYAN, 'center', 11)
    c.globalAlpha = 1
    label(p, tr({ zh: '雷射', en: 'Laser' }), 352, 46, '#8dffb4')
    label(p, tr({ zh: '熱點', en: 'Hot spots' }), 261, 277, '#8dffb4', 'center')
    label(p, tr({ zh: '金奈米粒子', en: 'Au nanoparticles' }), 24, 277, GOLD)
  },
}

/* ------------------------------------------------------------------ */
/* Gold nano-islands growing on a graphene sheet                        */
/* ------------------------------------------------------------------ */

/** Honeycomb bonds in sheet coordinates, built once */
const bonds: [number, number, number, number][] = []
const sites: [number, number][] = []
{
  const h = Math.sqrt(3) / 2
  const inside = (x: number, y: number) => Math.abs(x) <= 8.6 && Math.abs(y) <= 8.6
  for (let a = -14; a <= 14; a++)
    for (let b = -14; b <= 14; b++) {
      const x = (a + b * 0.5) * 2 * h
      const y = b * 1.5
      const nbr: [number, number][] = [
        [x, y + 1],
        [x - h, y - 0.5],
        [x + h, y - 0.5],
      ]
      if (!inside(x, y)) continue
      sites.push([x, y])
      nbr.forEach(([u, v]) => inside(u, v) && bonds.push([x, y, u, v]))
    }
  // Trim dangling bonds, so the sheet has a clean edge
  const key = (x: number, y: number) => `${x.toFixed(2)},${y.toFixed(2)}`
  for (let cut = true; cut; ) {
    const deg = new Map<string, number>()
    bonds.forEach(([a, b, u, v]) => [key(a, b), key(u, v)].forEach((n) => deg.set(n, (deg.get(n) ?? 0) + 1)))
    const keep = bonds.filter(([a, b, u, v]) => deg.get(key(a, b))! > 1 && deg.get(key(u, v))! > 1)
    cut = keep.length < bonds.length
    bonds.splice(0, bonds.length, ...keep)
    const on = sites.filter(([x, y]) => (deg.get(key(x, y)) ?? 0) > 1)
    sites.splice(0, sites.length, ...on)
  }
}

const nanoislands: Scene = {
  size: [480, 300],
  still: 8,
  caption: {
    zh: '金奈米島在石墨烯表面成核、長大，形成具 SERS 活性的混成材料。',
    en: 'Gold nano-islands nucleate and grow on graphene, forming a SERS-active hybrid.',
  },
  draw: (p, time) => {
    const { c, tr } = p
    const s = time % 14
    const wave = (x: number, y: number) => 5 * Math.sin(x * 0.45 + time * 0.9) + 4 * Math.sin(y * 0.5 - time * 0.7)
    const at = (x: number, y: number): [number, number] => [
      240 + (x - y) * 13.2,
      158 + (x + y) * 6.4 - wave(x, y),
    ]
    c.lineWidth = 1.6
    c.strokeStyle = 'rgba(95,214,238,0.8)'
    c.beginPath()
    bonds.forEach(([a, b, u, v]) => {
      c.moveTo(...at(a, b))
      c.lineTo(...at(u, v))
    })
    c.stroke()

    const away = 1 - ramp(s, 12.4, 13.8)
    Array.from({ length: 22 }, (_, i) => {
      const [x, y] = sites[Math.floor(rnd(i + 3) * sites.length)]
      return { x, y, i }
    })
      .sort((a, b) => a.x + a.y - (b.x + b.y))
      .forEach(({ x, y, i }) => {
        const start = 0.4 + rnd(i + 40) * 5
        const land = ramp(s, start, start + 1)
        const grow = ramp(s, start + 0.8, start + 5)
        const [px, py] = at(x, y)
        const r = (2.5 + grow * (5 + rnd(i + 70) * 7)) * away
        if (land <= 0) return
        c.globalAlpha = land
        // Atoms arrive from above, then the island grows where they landed
        goldBall(c, px, py - r * 0.7 - (1 - land) * 90, r)
        c.globalAlpha = 1
      })
    label(p, tr({ zh: '金奈米島', en: 'Au nano-islands' }), 24, 28, GOLD)
    label(p, tr({ zh: '石墨烯', en: 'Graphene' }), 24, 274, CYAN)
  },
}

/* ------------------------------------------------------------------ */
/* Dendrimer growing level by level                                     */
/* ------------------------------------------------------------------ */

const RADII = [0, 40, 74, 103, 127]

const dendrimer: Scene = {
  size: [480, 300],
  still: 10,
  caption: {
    zh: '樹枝狀高分子逐層分支：每多一層，末端官能基數量加倍。',
    en: 'A dendrimer branches level by level, doubling its end groups each time.',
  },
  draw: (p, time) => {
    const { c, tr } = p
    const s = time % 14
    const spin = time * 0.07
    const out = 1 - ramp(s, 12.8, 13.8)
    const grown = (g: number) => ramp(s, 0.4 + (g - 1) * 2.1, 2 + (g - 1) * 2.1)
    const angle = (g: number, i: number) => spin + ((i + 0.5) / (4 * 2 ** (g - 1))) * TAU
    c.globalAlpha = out
    glow(c, 276, 150, 150, '120,100,255', 0.2)
    let gen = 0
    for (let g = 4; g >= 1; g--) {
      const u = grown(g)
      if (u <= 0) continue
      gen = Math.max(gen, g)
      const n = 4 * 2 ** (g - 1)
      const tip = g === 4 ? 1 : 1 - grown(g + 1)
      for (let i = 0; i < n; i++) {
        const a = angle(g, i)
        const b = g > 1 ? angle(g - 1, Math.floor(i / 2)) : a
        const x0 = 276 + Math.cos(b) * RADII[g - 1]
        const y0 = 150 + Math.sin(b) * RADII[g - 1]
        const x = mix(x0, 276 + Math.cos(a) * RADII[g], u)
        const y = mix(y0, 150 + Math.sin(a) * RADII[g], u)
        c.beginPath()
        c.moveTo(x0, y0)
        c.lineTo(x, y)
        c.strokeStyle = g < 3 ? VIOLET : '#6fa8ff'
        c.lineWidth = 5 - g * 0.8
        c.stroke()
        disc(c, x, y, 2.4, '#6fa8ff')
        // End groups sit only on the outermost level
        disc(c, x, y, 4.4 * tip * u, GREEN)
      }
    }
    disc(c, 276, 150, 11, '#d9ccff')
    c.globalAlpha = 1
    label(p, tr({ zh: `第 ${gen} 層分支`, en: `Branching level ${gen}` }), 24, 28, INK, 'left', 15)
    label(p, tr({ zh: `${gen ? 4 * 2 ** (gen - 1) : 0} 個末端基`, en: `${gen ? 4 * 2 ** (gen - 1) : 0} end groups` }), 24, 52, GREEN)
  },
}

/* ------------------------------------------------------------------ */
/* Thrust 1 — molecularly imprinted film on MXene                       */
/* ------------------------------------------------------------------ */

const mip: Scene = {
  size: [360, 400],
  still: 9,
  caption: {
    zh: '只有形狀相符的目標分子能嵌入拓印孔穴。目標物訊號上升，內標維持不變。',
    en: 'Only the matching target fits the imprinted cavities. Its signal rises while the internal standard stays constant.',
  },
  draw: (p, time) => {
    const { c, tr } = p
    const s = time % 15
    const TOP = 262
    const xs = [48, 114, 180, 246, 312]
    // Target = ring with one side group; the cavity is the same outline, slightly larger
    const outline = (x: number, y: number, r: number, turn = 0) => {
      hexPath(c, x, y, r, turn)
      const a = turn + Math.PI / 2
      c.moveTo(x + Math.cos(a) * r * 1.35 + r * 0.45, y + Math.sin(a) * r * 1.35)
      c.arc(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35, r * 0.45, 0, TAU)
    }

    // MXene sheets (the conductive scaffold) under the film
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 2 ? '#33265f' : '#5a45a8'
      c.fillRect(-FAR, TOP + 74 + i * 12, FAR * 2, 8)
    }
    c.fillStyle = '#1c6672'
    c.fillRect(-FAR, TOP, FAR * 2, 70)
    c.fillStyle = BG
    for (let i = -20; i <= 25; i++) {
      const x = 48 + i * 66
      outline(x, TOP + 17, 16)
      c.fill()
      c.fillRect(x - 13.8, TOP - 1, 27.6, 18)
    }

    const wash = ramp(s, 12.6, 14.4)
    let bound = 0
    xs.forEach((x, i) => {
      const order = [2, 0, 3, 1, 4][i]
      const inn = ramp(s, 1.2 + order * 1.5, 3 + order * 1.5) * (1 - wash)
      bound += inn ** 4 / xs.length
      const fx = x + drift(i, time) * 26
      const fy = 176 + (i % 2) * 34 + drift(i + 6, time) * 18
      // Line up above the cavity first, then drop straight in
      const px = mix(fx, x, clamp(inn * 2))
      const py = mix(fy, TOP + 17, inn ** 2)
      const turn = drift(i + 2, time) * 2.4 * (1 - clamp(inn * 2))
      if (inn > 0.95) glow(c, x, TOP + 17, 34, '95,214,238', 0.4)
      outline(px, py, 13, turn)
      c.fillStyle = CYAN
      c.fill()
    })

    // Interferents of the wrong shape touch the surface and bounce away
    for (let i = 0; i < 4; i++) {
      const u = (time * 0.24 + i * 0.27) % 1
      const x = 76 + i * 72 + drift(i + 20, time) * 24
      const y = TOP - 14 - Math.abs(Math.cos(u * Math.PI)) * 92
      const a = time * 0.8 + i
      c.beginPath()
      const sides = i % 2 ? 3 : 4
      for (let j = 0; j < sides; j++) {
        const b = a + (j * TAU) / sides
        c[j ? 'lineTo' : 'moveTo'](x + Math.cos(b) * 13, y + Math.sin(b) * 13)
      }
      c.closePath()
      c.fillStyle = '#f0935a'
      c.fill()
    }

    readout(
      p,
      [16, 14, 206, 106],
      tr({ zh: 'DPV 電流', en: 'DPV current' }),
      (u) => 0.04 + 0.5 * peak(u, 0.27, 0.07) + 0.88 * bound * peak(u, 0.7, 0.075),
      CYAN,
    )
    label(p, tr({ zh: '內標', en: 'Int. std.' }), 66, 60, '#aebbd6', 'center', 12)
    label(p, tr({ zh: '目標分子', en: 'Target' }), 236, 34, CYAN)
    label(p, tr({ zh: '干擾物', en: 'Interferent' }), 236, 58, '#f0935a')
    label(p, tr({ zh: '拓印薄膜（MIP）', en: 'Imprinted film (MIP)' }), 180, TOP + 58, INK, 'center', 12)
    c.fillStyle = '#33265f'
    c.beginPath()
    c.roundRect(130, TOP + 88, 100, 26, 13)
    c.fill()
    label(p, 'MXene', 180, TOP + 101, '#d9ccff', 'center')
  },
}

/* ------------------------------------------------------------------ */
/* Thrust 2 — COF photoelectrode under chopped visible light            */
/* ------------------------------------------------------------------ */

const pec: Scene = {
  size: [360, 400],
  still: 8.5,
  caption: {
    zh: '可見光在 COF 中產生電子與電洞。腫瘤標記佔據孔穴後阻擋界面反應，光電流隨之下降。',
    en: 'Visible light creates electrons and holes in the COF. Bound markers block the surface reaction, so the photocurrent falls.',
  },
  draw: (p, time) => {
    const { c, tr } = p
    const LOOP = 16
    const s = time % LOOP
    const TOP = 250
    const COF = TOP + 16
    const BASE = COF + 78
    const xs = [60, 140, 220, 300]
    const inn = (i: number, at: number) => ramp(at, 2.6 + i * 2.3, 4.4 + i * 2.3) * (1 - ramp(at, 14.4, 15.6))
    const bound = (at: number) => xs.reduce((a, _, i) => a + inn(i, at) ** 3, 0) / xs.length
    // Light is chopped on and off, as in a real photocurrent measurement
    const lit = (at: number) => {
      const u = (at % 1.6) / 1.6
      return ramp(u, 0.05, 0.12) * (1 - ramp(u, 0.6, 0.67))
    }
    const on = lit(s)
    const amp = 1 - 0.68 * bound(s)

    c.fillStyle = `rgba(70,130,255,${0.05 + on * 0.24})`
    c.fillRect(-FAR, -FAR, FAR * 2, FAR + COF)

    // COF film: ordered honeycomb pores
    c.fillStyle = '#23184a'
    c.fillRect(-FAR, COF, FAR * 2, BASE - COF)
    c.strokeStyle = on > 0.5 ? '#b59cff' : '#7a64c9'
    c.lineWidth = 2
    for (let row = 0; row < 3; row++)
      for (let i = -40; i < 60; i++) {
        hexPath(c, i * 26 + (row % 2) * 13, COF + 17 + row * 22.5, 15)
        c.stroke()
      }
    c.fillStyle = '#3a4a70'
    c.fillRect(-FAR, BASE, FAR * 2, FAR)
    c.fillStyle = '#1c6672'
    c.fillRect(-FAR, TOP, FAR * 2, 16)
    c.fillStyle = BG
    for (let i = -20; i <= 25; i++) {
      c.beginPath()
      c.arc(60 + i * 80, TOP, 14, 0, Math.PI)
      c.fill()
    }

    // Charge carriers: electrons down to the electrode, holes up to the surface
    for (let j = 0; j < 12; j++) {
      const u = (time * 0.7 + j * 0.383) % 1
      const a = on * Math.sin(u * Math.PI) * clamp((amp - j / 12) * 8)
      if (a < 0.03) continue
      const x = 30 + ((j * 0.618) % 1) * 285
      const mid = COF + 34
      c.globalAlpha = a
      disc(c, x, mix(mid, BASE + 14, u), 8, '#58a6ff')
      label(p, 'e⁻', x, mix(mid, BASE + 14, u), '#04122e', 'center', 10, true)
      disc(c, x + 16, mix(mid, TOP + 6, u), 8, '#ff8aa5')
      label(p, 'h⁺', x + 16, mix(mid, TOP + 6, u), '#3a0413', 'center', 10, true)
      c.globalAlpha = 1
    }

    // Tumour marker: a lobed protein outline
    xs.forEach((x, i) => {
      const u = inn(i, s)
      const px = mix(x + drift(i, time) * 30, x, clamp(u * 1.8))
      const py = mix(172 + (i % 2) * 22 + drift(i + 5, time) * 14, TOP - 1, u ** 2)
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * TAU + time * 0.5 * (1 - u)
        disc(c, px + Math.cos(a) * 7, py + Math.sin(a) * 7, 7, j % 2 ? '#ffd166' : '#f7b733')
      }
      disc(c, px, py, 8, '#ffd166')
    })

    readout(
      p,
      [16, 14, 206, 106],
      tr({ zh: '光電流', en: 'Photocurrent' }),
      (u) => 0.04 + 0.9 * lit(u * LOOP) * (1 - 0.68 * bound(u * LOOP)),
      '#8db4ff',
      s / LOOP,
    )
    label(p, tr({ zh: '可見光', en: 'Visible light' }), 236, 34, on > 0.5 ? '#a9c4ff' : '#66789f')
    label(p, tr({ zh: '腫瘤標記', en: 'Tumor marker' }), 236, 58, '#ffd166')
    label(p, tr({ zh: 'COF 光電極', en: 'COF photoelectrode' }), 180, BASE + 38, '#d3c5ff', 'center')
  },
}

/* ------------------------------------------------------------------ */
/* Thrust 3 — Li+ hopping through COF channels, polysulfides blocked     */
/* ------------------------------------------------------------------ */

const ion: Scene = {
  size: [360, 400],
  still: 3,
  caption: {
    zh: '放電時，Li⁺ 沿孔壁的磺酸根跳躍前進。磺酸根帶負電，會排斥多硫化物陰離子，阻擋它們穿過孔道。',
    en: 'During discharge Li⁺ hops along sulfonate sites on the pore walls. Their negative charge repels polysulfide anions and keeps them from crossing.',
  },
  draw: (p, time) => {
    const { c, tr } = p
    const IN = 136
    const OUT = 330
    const STEP = 82
    c.fillStyle = '#4a4014'
    c.fillRect(-FAR, -FAR, FAR * 2, FAR + 54)
    c.fillStyle = '#56627e'
    c.fillRect(-FAR, OUT + 22, FAR * 2, FAR)

    // Pore walls, with fixed sulfonate groups alternating from side to side
    for (let i = -20; i <= 25; i++) {
      const x = 16 + i * STEP
      c.fillStyle = '#1d5d6b'
      c.beginPath()
      c.roundRect(x - 17, IN, 34, OUT - IN, 9)
      c.fill()
      c.strokeStyle = 'rgba(95,214,238,0.55)'
      c.lineWidth = 1.6
      for (let j = 0; j < 7; j++) {
        hexPath(c, x, IN + 18 + j * 26.4, 11)
        c.stroke()
      }
    }
    const ys = (n: number) => OUT - 14 - n * 30
    for (let i = -20; i <= 25; i++)
      for (let n = 0; n < 6; n++) disc(c, 16 + i * STEP + (n % 2 ? STEP - 20 : 20), ys(n), 6, '#ff7d8e')

    // Li+ hops: rest at a site, then jump to the next one on the opposite wall
    for (let i = -8; i < 12; i++)
      for (let j = 0; j < 3; j++) {
        const u = ((time * 0.13 + j / 3 + rnd(i + 30)) % 1) * 9 - 1.5
        const n = Math.floor(u)
        const f = ramp(u - n, 0.35, 1)
        const x0 = 16 + i * STEP + STEP / 2
        const side = (m: number) => (m < 0 || m > 5 ? 0 : m % 2 ? 1 : -1) * 8
        const x = x0 + mix(side(n), side(n + 1), f)
        const y = mix(ys(n), ys(n + 1), f)
        c.globalAlpha = clamp(u + 1.5) * clamp(7.5 - u)
        glow(c, x, y, 18, '90,240,150', 0.45)
        disc(c, x, y, 11, GREEN)
        label(p, 'Li⁺', x, y, '#04240f', 'center', 10.5, true)
        c.globalAlpha = 1
      }

    // Polysulfide chains knock on the pore mouths and turn back
    for (let i = -6; i < 10; i++) {
      const x = 57 + i * 98 + drift(i + 12, time) * 16
      const y = IN - 14 - Math.abs(Math.cos(time * 0.8 + i * 1.7)) * 40
      const tilt = drift(i + 3, time) * 0.3
      for (let j = -3; j <= 3; j++)
        disc(c, x + j * 10 * Math.cos(tilt), y + j * 10 * Math.sin(tilt) + (j % 2 ? 4 : -4), 7, j % 2 ? '#ffd84d' : '#e6b51e')
    }

    label(p, tr({ zh: '硫正極', en: 'Sulfur cathode' }), 20, 32, '#ffe27a')
    label(p, tr({ zh: '多硫化物', en: 'Polysulfides' }), 340, 32, '#ffd84d', 'right')
    label(p, tr({ zh: '鋰負極', en: 'Lithium anode' }), 20, OUT + 44, '#eaf0ff')
    label(p, tr({ zh: 'SO₃⁻ 固定在孔壁', en: 'SO₃⁻ fixed on walls' }), 300, OUT + 44, '#ffb3bd', 'right')
  },
}

export const SCENES: Record<SceneId, Scene> = { sers, sers3d, nanoislands, dendrimer, mip, pec, ion }
