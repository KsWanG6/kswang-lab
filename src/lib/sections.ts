/**
 * URL map for the site's sections (hash routing: #/research, #/join/graduate, ...).
 */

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
  if (section === 'join') return `/join/${sub === 'graduate' ? 'graduate' : 'undergrad'}`
  return `/${section}`
}
