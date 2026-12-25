/**
 * Lab news for the News page — add new items at the top, newest first.
 *
 * date: 'YYYY', 'YYYY-MM' or 'YYYY-MM-DD' (the page shows it in that precision).
 * Optional fields (description, links, pinned) are simply not shown when left out.
 * Text is bilingual: { zh: '中文', en: 'English' }. A plain string is shown in both languages.
 *
 * Example:
 *   {
 *     date: '2027-03',
 *     category: 'publication',
 *     title: { zh: '論文刊登於 Biosensors and Bioelectronics', en: 'Paper published in Biosensors and Bioelectronics' },
 *     description: { zh: 'MXene@MIP 電極同時定量兩種蛋白質結合型尿毒素。', en: 'An MXene@MIP electrode quantifies two protein-bound uremic toxins at once.' },
 *     links: [{ label: 'DOI', href: 'https://doi.org/10.…' }],
 *   },
 */

import type { T } from '../lib/i18n'

export const newsMeta = {
  /** Shown as "Updated …" — change it whenever you edit this file */
  updated: '2026-12-25',
}

export type NewsCategory = 'recruiting' | 'research' | 'publication' | 'patent' | 'award' | 'people'

export const NEWS_CATEGORIES: { id: NewsCategory; label: T; tint: string }[] = [
  { id: 'recruiting', label: { zh: '招生', en: 'Recruiting' }, tint: 'tag-green' },
  { id: 'research', label: { zh: '研究', en: 'Research' }, tint: 'tag-blue' },
  { id: 'publication', label: { zh: '論文', en: 'Papers' }, tint: 'tag-blue' },
  { id: 'patent', label: { zh: '專利', en: 'Patents' }, tint: 'tag-amber' },
  { id: 'award', label: { zh: '獲獎', en: 'Awards' }, tint: 'tag-amber' },
  { id: 'people', label: { zh: '人員', en: 'People' }, tint: 'tag-violet' },
]

export interface NewsItem {
  date: string
  category: NewsCategory
  title: T
  description?: T
  /** Internal links start with '/' (e.g. '/research'); others open in a new tab */
  links?: { label: T; href: string }[]
  /** Pinned items are shown first, above the timeline */
  pinned?: boolean
}

/** Address of an item within the News page. Counted from the oldest, so new items do not change it */
export const newsId = (n: NewsItem) => `news-${labNews.length - labNews.indexOf(n)}`

export const labNews: NewsItem[] = [
  {
    date: '2026-12',
    category: 'recruiting',
    pinned: true,
    title: { zh: '招收大學部專題生與碩博士研究生', en: 'Recruiting undergraduate researchers and graduate students' },
    description:
      { zh: '本期開放題目延伸自三個未來研究主軸：MXene 電化學蝕刻、分子拓印尿毒素感測、COF 光電化學晶片與 COF 固態電解質。歡迎來信洽詢。', en: 'This term’s open topics come from the three future research thrusts: electrochemically etched MXene, molecularly imprinted uremic-toxin sensing, COF photoelectrochemical chips and COF solid electrolytes. Inquiries welcome.' },
    links: [
      { label: { zh: '大學部專題', en: 'Undergraduate projects' }, href: '/join/undergrad' },
      { label: { zh: '碩士／博士班', en: 'Master’s / PhD' }, href: '/join/graduate' },
    ],
  },
  {
    date: '2026',
    category: 'research',
    title: { zh: '新研究方向：分子辨識電化學界面材料', en: 'New research direction: molecular-recognition electrochemical interface materials' },
    description:
      { zh: '實驗室未來將整合分子拓印高分子（MIP）、MXene 與共價有機框架（COF），分三階段發展 MXene@MIP 尿毒素感測、COF-MIP 腫瘤標記光電化學晶片，以及固態鋰電池用的 COF 固態電解質。', en: 'The lab will combine molecularly imprinted polymers (MIP), MXene and covalent organic frameworks (COF) in three stages: MXene@MIP uremic-toxin sensing, COF-MIP photoelectrochemical chips for tumor markers, and COF solid electrolytes for solid-state lithium batteries.' },
    links: [{ label: { zh: '研究方向', en: 'Research directions' }, href: '/research' }],
  },
  {
    date: '2026',
    category: 'patent',
    title: { zh: '王冠勛博士參與的兩項發明專利獲證', en: 'Two Taiwan invention patents co-invented by Dr. Wang granted' },
    description:
      { zh: 'TW I939135（具有機金屬框架之雙功能電化學與 SERS 感測元件）與 TW I939032（表面增強拉曼散射檢測基板、其製備方法及應用）。', en: 'TW I939135 (dual-function electrochemical and SERS sensing device with MOFs) and TW I939032 (SERS detection substrate, its preparation and applications).' },
    links: [{ label: { zh: '技術與專利', en: 'Technologies & patents' }, href: '/industry' }],
  },
  {
    date: '2026',
    category: 'publication',
    title: { zh: '王冠勛博士參與的四篇論文刊登於 Spectrochimica Acta Part A 與 Surface and Coatings Technology', en: 'Four papers co-authored by Dr. Wang in Spectrochimica Acta Part A and Surface and Coatings Technology' },
    description:
      { zh: '包含陽極氧化鋁複製之聚醯胺奈米柱陣列尿毒素檢測、AuNPs@GO 紙基層析–SERS 平台、大氣電漿改質的 Au@MoS₂ SERS 基板，以及全釩液流電池（VRFB）電極的電漿改質。', en: 'Including AAO-replicated polyamide nanorod arrays for uremic toxins, an AuNPs@GO paper chromatography–SERS platform, atmospheric-plasma-modified Au@MoS₂ for SERS, and plasma-modified electrodes for vanadium redox flow batteries (VRFBs).' },
    links: [{ label: { zh: '發表列表', en: 'Publications' }, href: '/publications' }],
  },
  {
    date: '2025',
    category: 'people',
    title: { zh: '王冠勛博士兼任明志科技大學材料工程系助理教授', en: 'Dr. Kuan-Syun Wang appointed Adjunct Assistant Professor, Department of Materials Engineering, MCUT' },
    links: [{ label: { zh: '人員', en: 'People' }, href: '/people' }],
  },
  {
    date: '2025',
    category: 'publication',
    title: { zh: '論文刊登於 Chemical Engineering Journal', en: 'Paper published in Chemical Engineering Journal' },
    description: { zh: '鍍有銀奈米島的光捕獲型可撓性倒金字塔微陣列 SERS 基板（IF 13.2）。', en: 'Light-capturing flexible inverted-pyramid microarrays with Ag nano-islands as SERS substrates (IF 13.2).' },
    links: [{ label: 'DOI', href: 'https://doi.org/10.1016/j.cej.2025.168060' }],
  },
  {
    date: '2025',
    category: 'patent',
    title: { zh: '中華民國發明專利 TW I890484 獲證', en: 'Taiwan invention patent TW I890484 granted' },
    description: { zh: '全釩氧化還原液流電池。', en: 'All-vanadium redox flow battery.' },
    links: [{ label: { zh: '技術與專利', en: 'Technologies & patents' }, href: '/industry' }],
  },
  {
    date: '2024',
    category: 'award',
    title: { zh: '王冠勛博士參與的團隊獲 2024\u00a0年國家新創精進獎', en: 'Dr. Wang’s collaborative team receives a 2024 National Innovation Award' },
    description: { zh: '磁性金屬二維奈米片於磁分離及 SERS 快速生醫檢測平台技術。', en: 'Magnetic metal 2D nanoplatelets for magnetic separation and rapid SERS biomedical detection.' },
  },
  {
    date: '2024',
    category: 'publication',
    title: { zh: '論文獲選 ACS Applied Polymer Materials 期刊封面', en: 'Paper selected as an ACS Applied Polymer Materials cover' },
    description: { zh: '兩親性銀–聚乙烯亞胺樹枝狀高分子奈米膠囊用於 SERS 檢測。', en: 'Amphiphilic Ag–polyethylenimine dendritic polymer nanocapsules for SERS detection.' },
    links: [{ label: 'DOI', href: 'https://doi.org/10.1021/acsapm.3c02978' }],
  },
  {
    date: '2024',
    category: 'publication',
    title: { zh: '論文刊登於 Biosensors and Bioelectronics', en: 'Paper published in Biosensors and Bioelectronics' },
    description: { zh: '可撓性電化學＋拉曼增強雙模式生物晶片，同時偵測 SARS-CoV-2 S1 蛋白。', en: 'A flexible dual-mode electrochemical + Raman-enhancing biochip for simultaneous detection of SARS-CoV-2 S1 protein.' },
    links: [{ label: 'DOI', href: 'https://doi.org/10.1016/j.bios.2024.116021' }],
  },
  {
    date: '2024',
    category: 'patent',
    title: { zh: '中華民國發明專利 TW I840219 獲證', en: 'Taiwan invention patent TW I840219 granted' },
    description: { zh: '用於表面增強拉曼光譜與電化學測試的可撓性感測元件及其製作方法。', en: 'Flexible sensing device for SERS and electrochemical testing, and its fabrication.' },
    links: [{ label: { zh: '技術與專利', en: 'Technologies & patents' }, href: '/industry' }],
  },
  {
    date: '2023',
    category: 'award',
    title: { zh: '王冠勛博士參與的發明獲 2023\u00a0年台灣創新技術博覽會金牌獎', en: 'Invention co-developed by Dr. Wang wins a Gold Medal at the 2023 Taiwan Innotech Expo' },
    description: { zh: '用於表面增強拉曼光譜與電化學測試的可撓性感測元件。', en: 'Flexible sensing device for SERS and electrochemical testing.' },
  },
]
