/**
 * URL map for the site's sections: real paths such as /research and /join/graduate.
 *
 * BASE is the folder the site is published under ('/kswang-lab' on GitHub Pages, '' for the
 * local dev server). It is set in scripts/build.mjs; with a custom domain it becomes ''.
 */
declare const __SITE_BASE__: string

export const BASE: string = typeof __SITE_BASE__ === 'string' ? __SITE_BASE__ : ''

/**
 * Page paths end in '/' (/research/), matching how GitHub Pages serves each page's folder,
 * so a shared or reloaded link never goes through a redirect.
 */
export const withSlash = (path: string) => (path.endsWith('/') ? path : `${path}/`)

/** Full link for an in-site path: to('/research') → '/kswang-lab/research/' */
export const to = (path: string) => BASE + withSlash(path)

/** Sections reachable by URL, with the browser-tab title each one gets */
export const SECTION_TITLES: Record<string, { zh: string; en: string }> = {
  home: { zh: 'KSWang Lab · 光電感測、奈米材料與高分子界面', en: 'KSWang Lab · SERS, Nanomaterials & Polymer Interfaces' },
  people: { zh: '成員 · KSWang Lab', en: 'People · KSWang Lab' },
  research: { zh: '研究 · KSWang Lab', en: 'Research · KSWang Lab' },
  publications: { zh: '發表 · KSWang Lab', en: 'Publications · KSWang Lab' },
  join: { zh: '加入我們 · KSWang Lab', en: 'Join Us · KSWang Lab' },
  industry: { zh: '產學合作 · KSWang Lab', en: 'Industry Collaboration · KSWang Lab' },
  news: { zh: '最新消息 · KSWang Lab', en: 'News · KSWang Lab' },
  contact: { zh: '聯絡 · KSWang Lab', en: 'Contact · KSWang Lab' },
}

/** Turn a section id ('research', 'join:graduate') into its URL path */
export function sectionPath(target: string): string {
  const [section, sub] = target.split(':')
  if (!section || section === 'home' || !(section in SECTION_TITLES)) return '/'
  if (section === 'join') return `/join/${sub === 'graduate' ? 'graduate' : 'undergrad'}/`
  return `/${section}/`
}
