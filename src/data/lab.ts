/**
 * Who and where the lab is — used by the home page, footer and contact page.
 *
 * Text is bilingual: { zh: '中文', en: 'English' }. Fields left as `null` are simply not shown.
 */
import type { T } from '../lib/i18n'

export const lab = {
  pi: { zh: '王冠勛 博士', en: 'Dr. Kuan-Syun Wang' } as T,
  affiliation: { zh: '明志科技大學材料工程系', en: 'Department of Materials Engineering, Ming Chi University of Technology' } as T,
  university: { zh: '明志科技大學', en: 'Ming Chi University of Technology, Taiwan' } as T,
  positions: {
    zh: '博士後研究員（2023\u2060–\u2060迄今）、兼任助理教授（2025\u2060–\u2060迄今）',
    en: 'Postdoctoral Fellow (2023–present), Adjunct Assistant Professor (2025–present)',
  } as T,
  address: { zh: '243303 新北市泰山區工專路 84 號', en: 'No. 84, Gongzhuan Rd., Taishan Dist., New Taipei City 243303, Taiwan' } as T,
  /** Building and room, e.g. { zh: '○○大樓 3 樓 301 室', en: 'Room 301, 3F, ○○ Building' } */
  room: null as T | null,
  /** Opens the campus on a map */
  mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('明志科技大學')}`,
}
