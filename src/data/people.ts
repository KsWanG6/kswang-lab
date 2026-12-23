/**
 * People data for the People page — edit this file when members join, graduate or change.
 *
 * Text is bilingual: { zh: '中文', en: 'English' }. A plain string is shown in both languages.
 * Any field left as `null` (or an empty list) is simply not shown on the page, so the page
 * never displays a placeholder. Fill a field in and it appears in the right place.
 */
import type { T } from '../lib/i18n'
import { stats } from './stats'
import avatarImg from '../assets/kswang.png'

export const peopleMeta = {
  /** Shown as "Updated …" — change it whenever you edit this file */
  updated: '2026-12-23',
}

/* ------------------------------------------------------------------ */
/* 1. Principal investigator                                           */
/* ------------------------------------------------------------------ */

const MCUT: T = { zh: '明志科技大學材料工程系', en: 'Dept. Materials Engineering, Ming Chi University of Technology' }
const NTU: T = { zh: '國立臺灣大學高分子科學與工程學研究所', en: 'Inst. Polymer Science and Engineering, National Taiwan University' }

export const pi = {
  name: 'Kuan-Syun Wang',
  nameZh: '王冠勛',
  avatar: avatarImg,
  positions: [
    {
      zh: '明志科技大學材料工程系 博士後研究員（2023–迄今）',
      en: 'Postdoctoral Fellow (2023–present), Dept. Materials Engineering, Ming Chi University of Technology',
    },
    {
      zh: '明志科技大學材料工程系 兼任助理教授（2025–迄今）',
      en: 'Adjunct Assistant Professor (2025–present), Dept. Materials Engineering, Ming Chi University of Technology',
    },
  ] as T[],
  bio: {
    zh: '王冠勛博士專注於表面增強拉曼散射（SERS）與電化學感測，以奈米混成材料、二維材料與樹枝狀高分子為基礎。下一階段的研究以「分子辨識電化學界面材料」為核心——MXene@MIP 感測器、用於癌症標誌物的 COF-MIP 光電化學晶片，以及固態鋰電池的 COF 固態電解質。',
    en: 'Dr. Wang works on surface-enhanced Raman scattering (SERS) and electrochemical sensing, built on nanohybrids, 2D materials and dendritic polymers. His next research program centers on molecular-recognition electrochemical interface materials — MXene@MIP sensors, COF-MIP photoelectrochemical chips for cancer biomarkers, and COF solid electrolytes for solid-state lithium batteries.',
  } as T,
  /** Counted from the publication and patent lists (data/stats.ts) */
  stats: [
    { value: String(stats.papers), label: { zh: 'SCI 期刊論文', en: 'SCI papers' } },
    { value: String(stats.hIndex), label: 'h-index' },
    { value: String(stats.patents), label: { zh: '中華民國專利', en: 'Taiwan patents' } },
    { value: String(stats.covers), label: { zh: '期刊封面', en: 'Journal covers' } },
  ] as { value: string; label: T }[],
  interests: [
    { zh: 'SERS 與電化學檢測', en: 'SERS & electrochemical detection' },
    { zh: '樹枝狀高分子自組裝奈米粒子', en: 'Dendritic polymer self-assembled nanoparticles' },
    { zh: '二維材料、石墨烯與碳量子點', en: '2D materials, graphene & carbon quantum dots' },
    { zh: '高分子固態電解質', en: 'Solid polymer electrolytes' },
    { zh: 'MIP／MXene／COF 界面', en: 'MIP / MXene / COF interfaces' },
  ] as T[],
  /** Newest first */
  timeline: [
    { years: { zh: '2025–迄今', en: '2025–present' }, role: { zh: '兼任助理教授', en: 'Adjunct Assistant Professor' }, place: MCUT },
    { years: { zh: '2023–迄今', en: '2023–present' }, role: { zh: '博士後研究員', en: 'Postdoctoral Fellow' }, place: MCUT },
    { years: '2022–2023', role: { zh: '兼任講師', en: 'Adjunct Lecturer' }, place: MCUT },
    { years: '2018–2023', role: { zh: '博士', en: 'PhD' }, place: NTU },
    { years: '2016–2018', role: { zh: '碩士', en: 'MS' }, place: MCUT },
    { years: '2012–2016', role: { zh: '學士', en: 'BS' }, place: MCUT },
  ] as { years: T; role: T; place: T }[],
  honors: [
    // year may be a number or a range string
    {
      year: 2024,
      text: {
        zh: '國家新創精進獎——磁性金屬二維奈米片於磁分離及 SERS 快速生醫檢測平台技術',
        en: 'National Innovation Award (國家新創精進獎) — magnetic 2D nanoplatelets for magnetic separation and rapid SERS biomedical detection',
      },
    },
    {
      year: 2023,
      text: {
        zh: '台灣創新技術博覽會 金牌獎——撓性 SERS／電化學感測元件',
        en: 'Gold Medal, Taiwan Innotech Expo — flexible SERS / electrochemical sensing device',
      },
    },
    {
      year: 2023,
      text: {
        zh: '第一屆國際碳材料研討會（ISCM-1）最佳海報獎',
        en: 'Best Poster Award – Excellence, 1st International Symposium on Carbon Materials (ISCM-1)',
      },
    },
    {
      year: '2023–24',
      text: {
        zh: '指導學生團隊：華立創新材料大賽 優選獎（2023）、入選獎（2024）',
        en: 'Student-team advisor: Wah Lee Innovative Materials Competition, Merit Award (2023) and Finalist (2024)',
      },
    },
  ] as { year: number | string; text: T }[],
  email: 'kuansyunwang@gmail.com',
  /** Phone number — kept off the public site (null) */
  mobile: null as string | null,
  /** e.g. 'Room ○○○, Engineering Building, MCUT' */
  office: null as T | null,
  scholarUrl: 'https://scholar.google.com.tw/citations?hl=zh-TW&user=h_dKk_8AAAAJ&view_op=list_works&sortby=pubdate' as string | null,
  /** e.g. 'https://orcid.org/0000-…' */
  orcidUrl: null as string | null,
  /** Link to a PDF CV */
  cvUrl: null as string | null,
}

/* ------------------------------------------------------------------ */
/* 2. Members                                                          */
/* ------------------------------------------------------------------ */

export type Role = 'postdoc' | 'phd' | 'master' | 'undergrad' | 'assistant'

export const ROLE_LABEL: Record<Role, T> = {
  postdoc: { zh: '博士後研究員', en: 'Postdoctoral researchers' },
  phd: { zh: '博士班', en: 'PhD students' },
  master: { zh: '碩士班', en: 'Master’s students' },
  undergrad: { zh: '大學部專題生', en: 'Undergraduate researchers' },
  assistant: { zh: '研究助理', en: 'Research assistants' },
}

export interface Member {
  name: string
  nameZh?: string
  role: Role
  /** e.g. 'Since 2027' or 'M1' */
  since?: T
  /** One-line project */
  project?: T
  /** Thrust id from data/research.ts: 'mxene-mip' | 'cof-pec' | 'cof-battery' */
  thrust?: string
  /** Imported photo, e.g. import photo from '../assets/people/chen.jpg' */
  photo?: string
  email?: string
}

/**
 * Example:
 * { name: 'Mei-Ling Chen', nameZh: '陳美玲', role: 'master', since: '2027', project: 'MIP electrodes for uremic toxins', thrust: 'mxene-mip' }
 */
export const members: Member[] = []

/** Former members, e.g. { name, nameZh, role: 'master', since: '2027–2029', next: 'R&D engineer, ○○ Corp.' } */
export const alumni: (Member & { next?: T })[] = []

/* ------------------------------------------------------------------ */
/* 3. Collaborators                                                    */
/* ------------------------------------------------------------------ */

/** e.g. { name: 'Prof. ○○○', affiliation: '○○ University', topic: 'clinical samples', url: 'https://…' } */
export const collaborators: { name: string; affiliation: T; topic?: T; url?: string }[] = []
