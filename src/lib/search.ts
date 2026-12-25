/**
 * Site-wide search. The index is built in the visitor's browser from the same data files the pages
 * show, the first time a search is made, so a new paper or topic is found without further work.
 *
 * Both languages are searched whatever the page language: a Chinese page finds an English paper
 * title and the reverse. Every word of the search must match somewhere in an entry.
 */
import { pages } from '../../scripts/pages.mjs'
import { formatDate } from '../components/news/NewsFeed'
import { conferencePapers, honors, otherJournalPapers, patents } from '../data/achievements'
import { INDUSTRY_LABEL, MATURITY_LABEL, industryPatents, technologies } from '../data/industry'
import { NEWS_CATEGORIES, labNews, newsId } from '../data/news'
import { ROLE_LABEL, alumni, collaborators, members, pi } from '../data/people'
import { TOPICS, publications, roleOf, topicsOf } from '../data/publications'
import { AUDIENCE_LABEL, topics } from '../data/recruitment'
import { THRUST_STATE_LABEL, areas, thrusts } from '../data/research'
import { stats } from '../data/stats'
import { Bi, T, pick } from './i18n'

/* ------------------------------------------------------------------ */
/* Kinds of result, in the order they are listed                       */
/* ------------------------------------------------------------------ */

export const SEARCH_TYPES = [
  { id: 'page', label: { zh: '頁面', en: 'Pages' } },
  { id: 'research', label: { zh: '研究方向', en: 'Research' } },
  { id: 'topic', label: { zh: '學生題目', en: 'Student topics' } },
  { id: 'technology', label: { zh: '合作技術', en: 'Technologies' } },
  { id: 'people', label: { zh: '成員', en: 'People' } },
  { id: 'publication', label: { zh: '期刊論文', en: 'Journal papers' } },
  { id: 'patent', label: { zh: '專利', en: 'Patents' } },
  { id: 'conference', label: { zh: '研討會論文', en: 'Conference papers' } },
  { id: 'honor', label: { zh: '獲獎', en: 'Honors & awards' } },
  { id: 'news', label: { zh: '最新消息', en: 'News' } },
] as const

export type SearchType = (typeof SEARCH_TYPES)[number]['id']

export interface Entry {
  type: SearchType
  /** In-site path ('/research/#area-sers') or a full address, which opens in a new tab */
  href: string
  title: T
  /** Short line about the entry: year, journal, status */
  meta?: T
  /** Running text; the part that matches is shown under the title */
  texts: T[]
  /** Further words that find this entry but are not shown */
  keys?: T[]
}

export interface Hit {
  entry: Entry
  score: number
  /** What to highlight, already folded */
  marks: string[]
}

/* ------------------------------------------------------------------ */
/* The entries                                                         */
/* ------------------------------------------------------------------ */

/** Joins texts into one, language by language */
const join = (sep: string, ...parts: (T | false | null | undefined)[]): Bi => {
  const list = parts.filter(Boolean) as T[]
  return { zh: list.map((p) => pick(p, 'zh')).join(sep), en: list.map((p) => pick(p, 'en')).join(sep) }
}

/** What visitors may call a page, beyond its title and description */
const PAGE_WORDS: Record<string, string> = {
  '/': '首頁 home',
  '/people': '老師 指導教授 學經歷 履歷 professor advisor CV members',
  '/publications': '期刊 著作 引用 journal articles citations awards',
  '/join/undergrad': '加入我們 專題 大學生 實習 學分 常見問題 undergraduate join us FAQ internship',
  '/join/graduate': '加入我們 研究生 碩士 博士 推甄 甄試 考試 入學 常見問題 graduate students join us admission FAQ',
  '/industry': '企業 公司 廠商 技術移轉 授權 保密協議 樣品分析 company licensing NDA patents consulting testing',
  '/contact': '聯絡我們 信箱 email 地點 contact address',
}

const withoutSiteName = (title: Bi): Bi => ({
  zh: title.zh.replace(/ · KSWang Lab$/, ''),
  en: title.en.replace(/ · KSWang Lab$/, ''),
})

/** Notes in the journal line, shown as words instead of brackets */
const NOTES = /\s*[([](SCI|Co-first author|Cover Image|Representative work)[)\]]/gi

function collect(): Entry[] {
  const doi = (id: string) => `https://doi.org/${id}`
  return [
    ...(pages(stats) as { path: string; title: Bi; description: Bi; noindex?: boolean }[])
      .filter((p) => !p.noindex)
      .map((p): Entry => ({
        type: 'page',
        href: p.path,
        title: withoutSiteName(p.title),
        texts: [p.description],
        keys: PAGE_WORDS[p.path] ? [PAGE_WORDS[p.path]] : [],
      })),

    ...thrusts.map((th): Entry => ({
      type: 'research',
      href: `/research/#thrust-${th.id}`,
      title: th.title,
      meta: join(' · ', th.stage, th.field, THRUST_STATE_LABEL[th.state]),
      texts: [th.question, th.approach, ...th.milestones],
    })),
    ...areas.map((a): Entry => ({
      type: 'research',
      href: `/research/#area-${a.id}`,
      title: a.title,
      meta: { zh: '已發表的研究基礎', en: 'Published groundwork' },
      texts: [a.description, a.question, { zh: join('、', ...a.topics).zh, en: join(', ', ...a.topics).en }],
      keys: [a.short],
    })),

    ...topics.map((tp): Entry => ({
      type: 'topic',
      href: `/join/${tp.audience.includes('undergrad') ? 'undergrad' : 'graduate'}/#topic-${tp.id}`,
      title: tp.title,
      meta: join(
        ' · ',
        tp.status === 'open' ? { zh: '本期開放', en: 'Open' } : { zh: '延伸自已發表研究', en: 'From published work' },
        { zh: join('、', ...tp.audience.map((a) => AUDIENCE_LABEL[a])).zh, en: join(', ', ...tp.audience.map((a) => AUDIENCE_LABEL[a])).en },
      ),
      texts: [tp.question, tp.tasks, { zh: join('、', ...tp.skills).zh, en: join(', ', ...tp.skills).en }],
      keys: [{ zh: '題目', en: 'project topic' }],
    })),

    ...technologies.map((tc): Entry => ({
      type: 'technology',
      href: `/industry/#tech-${tc.id}`,
      title: tc.title,
      meta: join(' · ', MATURITY_LABEL[tc.maturity], ...tc.industries.map((x) => INDUSTRY_LABEL[x])),
      texts: [tc.approach, tc.problem, { zh: join('、', ...tc.offers).zh, en: join(', ', ...tc.offers).en }],
      keys: tc.patents,
    })),

    {
      type: 'people',
      href: '/people/#people-pi',
      title: { zh: `${pi.nameZh} ${pi.name}`, en: `${pi.name} ${pi.nameZh}` },
      meta: pi.positions[pi.positions.length - 1],
      texts: [pi.bio, { zh: join('、', ...pi.interests).zh, en: join(', ', ...pi.interests).en }],
      keys: [{ zh: '主持人', en: 'principal investigator' }, pi.email, ...pi.timeline.flatMap((x) => [x.role, x.place])],
    },
    ...[...members.map((m) => ({ ...m, now: true })), ...alumni.map((m) => ({ ...m, now: false }))].map((m): Entry => ({
      type: 'people',
      href: m.now ? '/people/#people-team' : '/people/',
      title: { zh: [m.nameZh, m.name].filter(Boolean).join(' '), en: [m.name, m.nameZh].filter(Boolean).join(' ') },
      meta: join(' · ', ROLE_LABEL[m.role], m.since),
      texts: m.project ? [m.project] : [],
    })),
    ...collaborators.map((c): Entry => ({
      type: 'people',
      href: '/people/',
      title: c.name,
      meta: join(' · ', { zh: '合作者', en: 'Collaborator' }, c.affiliation),
      texts: c.topic ? [c.topic] : [],
    })),

    ...publications.map((p): Entry => {
      const role = roleOf(p)
      return {
        type: 'publication',
        href: p.doi ? doi(p.doi) : '/publications/#pub-journal',
        title: p.title,
        meta: join(
          ' · ',
          String(p.year),
          role.cover && { zh: '期刊封面', en: 'Cover article' },
          /representative work/i.test(p.journalMeta) && { zh: '代表作', en: 'Representative work' },
          p.journalMeta.replace(NOTES, ''),
        ),
        texts: [p.authors.replace(/\*/g, '')],
        keys: [
          ...topicsOf(p).map((id) => TOPICS.find((x) => x.id === id)!.label),
          role.first ? { zh: '第一作者', en: 'first author co-first author' } : '',
          role.corresponding ? { zh: '通訊作者', en: 'corresponding author' } : '',
          p.doi ?? '',
        ],
      }
    }),
    ...otherJournalPapers.map((p): Entry => ({
      type: 'publication',
      href: '/publications/#pub-other',
      title: p.text,
      meta: String(p.year),
      texts: [],
    })),

    ...patents.map((p): Entry => {
      // The Industry page keeps the same patents with their titles set apart
      const known = industryPatents.find((x) => pick(p.text, 'zh').includes(x.no))
      return {
        type: 'patent',
        href: '/publications/#pub-patents',
        title: known?.title ?? p.text,
        meta: join(' · ', String(p.year), known?.no),
        texts: known ? [p.text] : [],
        keys: [{ zh: '中華民國發明專利', en: 'Taiwan invention patent' }],
      }
    }),
    ...conferencePapers.map((p): Entry => ({
      type: 'conference',
      href: '/publications/#pub-conference',
      title: p.text,
      meta: String(p.year),
      texts: [],
      keys: [{ zh: '國際研討會論文 海報', en: 'conference paper' }],
    })),
    ...honors.map((h): Entry => {
      const [zh, zhMore] = split(pick(h.text, 'zh'))
      const [en, enMore] = split(pick(h.text, 'en'))
      return {
        type: 'honor',
        href: '/publications/#pub-honors',
        title: { zh, en },
        meta: String(h.year),
        texts: [{ zh: zhMore, en: enMore }],
        keys: [{ zh: '獲獎 得獎', en: 'honor award' }],
      }
    }),

    ...labNews.map((n): Entry => ({
      type: 'news',
      href: `/news/#${newsId(n)}`,
      title: n.title,
      meta: join(
        ' · ',
        { zh: formatDate(n.date, 'zh'), en: formatDate(n.date, 'en') },
        NEWS_CATEGORIES.find((c) => c.id === n.category)?.label,
      ),
      texts: n.description ? [n.description] : [],
    })),
  ]
}

/** 'Award — what it was for' → its two halves */
const split = (text: string): [string, string] => {
  const i = text.indexOf(' — ')
  return i < 0 ? [text, ''] : [text.slice(0, i), text.slice(i + 3)]
}

/* ------------------------------------------------------------------ */
/* Folding: the form in which texts and searches are compared          */
/* ------------------------------------------------------------------ */

interface Folded {
  text: string
  /** For each folded character, where it came from in the original */
  from: number[]
  /** Whether a word starts here, so that a short word such as MIP is not found inside another one */
  start: boolean[]
}

const DASH = /[-\u00ad\u2010-\u2015\u2212\ufe58\ufe63\uff0d]/
const LATIN = /[a-z0-9]/

/**
 * Small letters, half-width characters, plain digits for subscripts (Ti₃C₂Tₓ → ti3c2tx, MoS₂ → mos2),
 * no accents, and no hyphens (EC-SERS, EC–SERS and ECSERS are the same word).
 */
function fold(source: string): Folded {
  let text = ''
  const from: number[] = []
  const start: boolean[] = []
  let boundary = true
  let i = 0
  for (const char of source) {
    const plain = char.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    for (const c of plain) {
      if (DASH.test(c)) {
        boundary = true
        continue
      }
      const latin = LATIN.test(c)
      for (let k = 0; k < c.length; k++) {
        text += c[k]
        from.push(i)
        start.push(boundary || !latin)
      }
      boundary = !latin
    }
    i += char.length
  }
  return { text, from, start }
}

/** Element symbols and other two-letter names, which are also the beginning of ordinary words */
const SYMBOL = /^(ag|au|go|li|ni)$/

/** Where a folded word occurs, from a position on; -1 when it does not */
function indexIn(f: Folded, word: string, at = 0): number {
  for (let i = f.text.indexOf(word, at); i >= 0; i = f.text.indexOf(word, i + 1)) {
    if (word.length > 3 || !LATIN.test(word) || f.start[i]) {
      if (!SYMBOL.test(word) || f.start[i + 2] !== false || f.text.startsWith('nps', i + 2)) return i
    }
  }
  return -1
}

/* ------------------------------------------------------------------ */
/* Words with the same meaning                                         */
/* ------------------------------------------------------------------ */

/** One group per line; searching for any of them also finds the others */
const SAME: string[][] = [
  ['王冠勛', 'Kuan-Syun Wang', '王老師', '王博士', '王教授', 'Dr. Wang'],
  ['尿毒素', 'uremic', 'uraemic', '尿毒'],
  ['拉曼', 'Raman', 'SERS'],
  ['電池', 'battery', 'batteries', 'VRFB'],
  ['電解質', 'electrolyte'],
  ['固態', 'solid-state', 'solid electrolyte', 'solid polymer electrolyte'],
  ['鋰', 'lithium'],
  ['電容', 'capacitor'],
  ['儲能', '能源', 'energy storage', 'energy'],
  ['專題', '專題生', '大學部', '大學生', 'undergraduate', 'undergrad'],
  ['碩士', '碩士班', '研究生', 'master', 'graduate student'],
  ['博士班', '博士生', 'PhD', 'doctoral'],
  ['專利', 'patent'],
  ['獲獎', '得獎', '獎項', 'award', 'honor', 'honour', 'prize'],
  ['封面', 'cover image', 'cover article', 'journal cover', '期刊封面'],
  ['論文', 'paper', 'publication', '發表'],
  ['檢測', '偵測', '感測', 'detection', 'detect', 'sensing', 'sensor'],
  ['感測器', 'sensor'],
  ['晶片', 'chip', 'biochip'],
  ['基板', 'substrate'],
  ['電化學', 'electrochemical', 'electrochemistry', 'electrochem'],
  ['光電化學', 'photoelectrochemical', 'photoelectrochemistry', 'PEC'],
  ['電極', 'electrode'],
  ['石墨烯', 'graphene'],
  ['氧化石墨烯', 'graphene oxide', 'GO'],
  ['二維材料', '2D materials', 'nanosheet'],
  ['分子拓印', 'molecularly imprinted', 'molecular imprinting', 'MIP', '拓印', 'imprinted'],
  ['共價有機框架', 'covalent organic framework', 'COF'],
  ['金屬有機框架', '有機金屬框架', '有機金屬骨架', 'metal-organic framework', 'MOF'],
  ['MXene', 'Ti3C2Tx', 'Ti3C2'],
  ['二硫化鉬', 'MoS2'],
  ['高分子', '聚合物', 'polymer'],
  ['樹枝狀', 'dendritic', 'dendrimer'],
  ['奈米膠囊', 'nanocapsule'],
  ['奈米粒子', '奈米顆粒', 'nanoparticle'],
  ['奈米', 'nano'],
  ['金奈米', 'gold nano', 'Au nano', 'AuNP'],
  ['銀奈米', 'silver nano', 'Ag nano', 'AgNP'],
  ['銀', 'silver', 'Ag'],
  ['金', 'gold', 'Au'],
  ['磁性', 'magnetic'],
  ['細菌', 'bacteria', '抗菌', 'antibacterial'],
  ['新冠', '新冠肺炎', '新冠病毒', 'COVID', 'COVID-19', 'SARS-CoV-2'],
  ['癌症', '腫瘤', 'cancer', 'tumor', 'tumour'],
  ['塗層', '塗料', 'coating'],
  ['防蝕', '腐蝕', 'corrosion', 'steel protection'],
  ['電磁屏蔽', '電磁波屏蔽', 'EMI shielding', 'electromagnetic wave shielding'],
  ['電漿', 'plasma'],
  ['3D 列印', '3D printing', '列印', 'printing'],
  ['觸媒', '催化', 'catalyst', 'catalytic', 'catalysis'],
  ['染料', 'dye', '汙染物', '污染物', 'pollutant'],
  ['環境', 'environment'],
  ['招生', '招募', 'recruiting', 'open positions'],
  ['產學', '產學合作', 'industry', 'industry collaboration'],
  ['聯絡', '聯繫', 'contact'],
]

/* ------------------------------------------------------------------ */
/* Matching                                                            */
/* ------------------------------------------------------------------ */

interface Indexed {
  entry: Entry
  /** Folded texts with their weight: title before short line before text before hidden words */
  fields: { f: Folded; weight: number }[]
}

let index: { entries: Indexed[]; same: Map<string, string[]> } | null = null

function getIndex() {
  if (index) return index
  const both = (v: T) => (typeof v === 'string' ? [v] : [v.zh, v.en]).filter(Boolean).map(fold)
  const field = (v: T, weight: number) => both(v).map((f) => ({ f, weight }))
  const same = new Map<string, string[]>()
  for (const group of SAME) {
    const words = group.map((w) => fold(w).text)
    for (const w of words) same.set(w, [...new Set([...(same.get(w) ?? [w]), ...words])])
  }
  index = {
    same,
    entries: collect().map((entry) => ({
      entry,
      fields: [
        ...field(entry.title, 10),
        ...(entry.meta ? field(entry.meta, 5) : []),
        ...entry.texts.flatMap((x) => field(x, 3)),
        ...(entry.keys ?? []).flatMap((x) => field(x, 2)),
      ],
    })),
  }
  return index
}

/** A searched word with its other forms: same meaning, singular for plural */
function formsOf(word: string): string[] {
  const { same } = getIndex()
  const forms = [word]
  if (/^[a-z]{3,}s$/.test(word) && !/(ss|sers|sars)$/.test(word)) {
    forms.push(word.endsWith('ies') ? `${word.slice(0, -3)}y` : word.slice(0, -1))
  }
  return [...new Set(forms.flatMap((w) => [w, ...(same.get(w) ?? [])]))]
}

interface Found {
  score: number
  marks: string[]
}

/** Best place where the word, or another form of it, occurs in an entry */
function findWord({ fields }: Indexed, word: string): Found | null {
  const forms = formsOf(word)
  let score = 0
  for (const { f, weight } of fields) {
    forms.forEach((form, i) => {
      // The word itself counts a little more than its other forms
      const value = i === 0 ? weight : weight * 0.8
      if (value > score && indexIn(f, form) >= 0) score = value
    })
  }
  return score ? { score, marks: forms } : null
}

/**
 * Chinese is written without spaces, so 尿毒素檢測 also has to find 檢測尿毒素: a run of characters
 * matches when it can be cut into pieces of two or more that all occur in the entry.
 */
function findPieces(entry: Indexed, run: string): Found | null {
  const chars = [...run]
  const seen = new Map<number, Found[] | null>()
  const from = (i: number): Found[] | null => {
    if (i === chars.length) return []
    if (seen.has(i)) return seen.get(i)!
    let result: Found[] | null = null
    for (let end = chars.length; end >= i + 2 && !result; end--) {
      const first = findWord(entry, chars.slice(i, end).join(''))
      const rest = first && from(end)
      if (first && rest) result = [first, ...rest]
    }
    seen.set(i, result)
    return result
  }
  const pieces = from(0)
  if (!pieces) return null
  return { score: Math.min(...pieces.map((p) => p.score)) * 0.6, marks: pieces.flatMap((p) => p.marks) }
}

interface Word {
  /** As typed, for "search only for …" */
  typed: string
  text: string
  /** The parts of a hyphenated word: nano-island also finds "nano island" */
  parts: string[]
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with'])
const HAN = /[\u3400-\u9fff\uf900-\ufaff]/

/** 'SERS檢測 of Ti₃C₂Tₓ' → SERS, 檢測, ti3c2tx */
function wordsOf(query: string): Word[] {
  const words = query
    .replace(/https?:\/\/(dx\.)?doi\.org\//gi, '')
    .normalize('NFKC')
    .split(/[\s,、;。"“”「」()]+|[的與]/)
    // Chinese and Latin letters next to each other are separate words: 3D列印, COF固態電解質
    .flatMap((w) => w.match(/[\u3400-\u9fff\uf900-\ufaff]+|[^\u3400-\u9fff\uf900-\ufaff]+/g) ?? [])
    .map((typed) => ({
      typed,
      text: fold(typed).text,
      parts: typed
        .split(DASH)
        .map((p) => fold(p).text)
        .filter(Boolean),
    }))
    .filter((w) => /[\p{L}\p{N}]/u.test(w.text))
  const content = words.filter((w) => !SMALL_WORDS.has(w.text))
  return content.length ? content : words
}

function match(entry: Indexed, word: Word): Found | null {
  const direct = findWord(entry, word.text)
  if (direct) return direct
  if (HAN.test(word.text)) return [...word.text].length >= 4 ? findPieces(entry, word.text) : null
  if (word.parts.length > 1 && word.parts.every((p) => p.length > 1)) {
    const found = word.parts.map((p) => findWord(entry, p))
    if (found.every((f): f is Found => !!f)) {
      return { score: Math.min(...found.map((f) => f.score)) * 0.8, marks: found.flatMap((f) => f.marks) }
    }
  }
  return null
}

/** A single letter would match nearly everything */
export const isSearchable = (query: string) => {
  const words = wordsOf(query)
  return words.some((w) => HAN.test(w.text) || w.text.length > 1)
}

/** Results by relevance; within the same relevance in the order of the data files, newest first */
export function search(query: string): Hit[] {
  if (!isSearchable(query)) return []
  const words = wordsOf(query)
  const phrase = fold(query.trim()).text
  const hits: Hit[] = []
  for (const item of getIndex().entries) {
    let score = 0
    const marks: string[] = []
    const all = words.every((w) => {
      const found = match(item, w)
      if (!found) return false
      score += found.score
      marks.push(...found.marks)
      return true
    })
    if (!all) continue
    // Several words in the searched order, and a title that is exactly what was searched for
    if (words.length > 1 && item.fields.some(({ f, weight }) => weight === 10 && f.text.includes(phrase))) score += 5
    if (item.fields.some(({ f, weight }) => weight === 10 && f.text === phrase)) score += 5
    hits.push({ entry: item.entry, score, marks: [...new Set(marks)] })
  }
  return hits.sort((a, b) => b.score - a.score)
}

/** For a search without results: those of its words that would find something by themselves */
export function wordsThatMatch(query: string): string[] {
  const words = [...new Set(wordsOf(query).map((w) => w.typed))]
  return words.length > 1 ? words.filter((w) => search(w).length) : []
}

/* ------------------------------------------------------------------ */
/* Highlighting                                                        */
/* ------------------------------------------------------------------ */

/** Cuts a text into parts, the matching ones marked */
export function highlight(text: string, marks: string[]): { text: string; hit: boolean }[] {
  const f = fold(text)
  const on = new Uint8Array(text.length + 1)
  for (const word of marks) {
    if (!word) continue
    for (let i = indexIn(f, word); i >= 0; i = indexIn(f, word, i + 1)) {
      const end = i + word.length < f.from.length ? f.from[i + word.length] : text.length
      // The hyphen after EC in EC-SERS is folded away; it does not belong to the word
      let last = end
      while (last > f.from[i] + 1 && DASH.test(text[last - 1])) last--
      on.fill(1, f.from[i], last)
    }
  }
  const parts: { text: string; hit: boolean }[] = []
  for (let i = 0; i < text.length; ) {
    let end = i + 1
    while (end < text.length && on[end] === on[i]) end++
    parts.push({ text: text.slice(i, end), hit: on[i] === 1 })
    i = end
  }
  return parts
}

/**
 * The text to show under a title: the first one that matches in the page's language, starting
 * shortly before the match when that is far into it.
 */
export function snippet(texts: string[], marks: string[]): string {
  let text = texts[0] ?? ''
  let at = 0
  for (const candidate of texts) {
    const parts = highlight(candidate, marks)
    const first = parts.findIndex((p) => p.hit)
    if (first < 0) continue
    text = candidate
    at = parts.slice(0, first).reduce((n, p) => n + p.text.length, 0)
    break
  }
  const lead = HAN.test(text) ? 24 : 60
  if (at <= lead * 1.5) return text
  let from = at - lead
  // Start at a word or after a comma, not in the middle
  const gap = text.slice(from, at).search(/[\s，、。；,]/)
  if (gap >= 0) from += gap + 1
  return `…${text.slice(from).trimStart()}`
}
