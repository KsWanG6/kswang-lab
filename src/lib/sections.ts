/**
 * URL map for the site: real paths such as /research and /join/graduate for Chinese, and the
 * same paths under /en for English (/en/research), so each language can be shared and indexed.
 *
 * BASE is the folder the site is published under ('/kswang-lab' on GitHub Pages, '' for the
 * local dev server). It is set in scripts/build.mjs; with a custom domain it becomes ''.
 */
declare const __SITE_BASE__: string

export type Lang = 'zh' | 'en'
export type JoinTrack = 'undergrad' | 'graduate'

export const BASE: string = typeof __SITE_BASE__ === 'string' ? __SITE_BASE__ : ''

/**
 * Page paths end in '/' (/research/), matching how GitHub Pages serves each page's folder,
 * so a shared or reloaded link never goes through a redirect.
 */
export const withSlash = (path: string) => (path.endsWith('/') ? path : `${path}/`)

/** '/kswang-lab/en/research/' → '/en/research/' */
export const stripBase = (pathname: string) =>
  BASE && (pathname === BASE || pathname.startsWith(`${BASE}/`)) ? pathname.slice(BASE.length) || '/' : pathname

/** Language of a path (without BASE): '/en/research/' → 'en' */
export const langOfPath = (path: string): Lang => (/^\/en(\/|$)/.test(path) ? 'en' : 'zh')

/** The same page in a language: ('/en/research/', 'zh') → '/research/' */
export const pathInLang = (path: string, lang: Lang) => {
  const plain = langOfPath(path) === 'en' ? path.slice(3) || '/' : path
  return withSlash(lang === 'en' ? (plain === '/' ? '/en' : `/en${plain}`) : plain)
}

/** Sections reachable by URL, with their browser-tab titles */
export const SECTION_TITLES: Record<string, { zh: string; en: string }> = {
  home: { zh: 'KSWang Lab · SERS 光電感測、奈米材料與高分子界面', en: 'KSWang Lab · SERS, Nanomaterials & Polymer Interfaces' },
  people: { zh: '成員 · KSWang Lab', en: 'People · KSWang Lab' },
  research: { zh: '研究 · KSWang Lab', en: 'Research · KSWang Lab' },
  publications: { zh: '發表 · KSWang Lab', en: 'Publications · KSWang Lab' },
  news: { zh: '最新消息 · KSWang Lab', en: 'News · KSWang Lab' },
  join: { zh: '加入我們 · KSWang Lab', en: 'Join Us · KSWang Lab' },
  industry: { zh: '產學合作 · KSWang Lab', en: 'Industry Collaboration · KSWang Lab' },
  contact: { zh: '聯絡 · KSWang Lab', en: 'Contact · KSWang Lab' },
  privacy: { zh: '隱私與網站說明 · KSWang Lab', en: 'Privacy & Site Information · KSWang Lab' },
  search: { zh: '搜尋 · KSWang Lab', en: 'Search · KSWang Lab' },
}

/** The two join pages have titles of their own */
const JOIN_TITLES: Record<JoinTrack, { zh: string; en: string }> = {
  undergrad: { zh: '大學部專題生招募 · KSWang Lab', en: 'Undergraduate Projects · KSWang Lab' },
  graduate: { zh: '碩博士班招募 · KSWang Lab', en: 'Master’s & PhD · KSWang Lab' },
}

/** Browser-tab title of a page; the same words as in scripts/pages.mjs */
export const titleOf = (page: { section: string; track: JoinTrack }) =>
  page.section === 'join' ? JOIN_TITLES[page.track] : SECTION_TITLES[page.section]

/** Which page a path (without BASE, either language) shows; null when there is no such page */
export function pageOfPath(path: string): { section: string; track: JoinTrack } | null {
  const [section = 'home', sub, ...rest] = pathInLang(path, 'zh').split('/').filter(Boolean)
  if (!Object.keys(SECTION_TITLES).includes(section) || rest.length) return null
  if (section === 'join' && (!sub || sub === 'undergrad' || sub === 'graduate')) {
    return { section, track: sub === 'graduate' ? 'graduate' : 'undergrad' }
  }
  return sub ? null : { section, track: 'undergrad' }
}

/** Turn a section id ('research', 'join:graduate') into its URL path */
export function sectionPath(target: string): string {
  const [section, sub] = target.split(':')
  if (!section || section === 'home' || !(section in SECTION_TITLES)) return '/'
  if (section === 'join') return `/join/${sub === 'graduate' ? 'graduate' : 'undergrad'}/`
  return `/${section}/`
}
