/**
 * SearchPage
 * Search over the whole site (/search/?q=…). The address carries the search and the chosen kind of
 * result, so a result list can be shared, reloaded and returned to with the back button. Typing
 * replaces the current history entry; choosing a kind of result adds one.
 */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router'
import { ArrowRight, ExternalLink, Search, X } from 'lucide-react'
import SectionHeader from '../SectionHeader'
import ChemText from '../typography/ChemText'
import { Lang, T, pick, useLang } from '../../lib/i18n'
import { pageOfPath, pathInLang } from '../../lib/sections'
import { Hit, SEARCH_TYPES, SearchType, highlight, isSearchable, search, snippet, wordsThatMatch } from '../../lib/search'

/** The search field; the menu's search button and the "/" key look for it */
export const SEARCH_FIELD = 'site-search'

/** Results shown per kind before "show all"; one more is simply shown */
const FIRST = 5

const SUGGESTIONS: T[] = [
  'SERS',
  'MXene',
  { zh: '尿毒素', en: 'Uremic toxins' },
  { zh: '固態電池', en: 'Solid-state batteries' },
  { zh: '專題', en: 'Undergraduate projects' },
  { zh: '專利', en: 'Patents' },
]

const PAGES: { path: string; label: T }[] = [
  { path: '/research', label: { zh: '研究', en: 'Research' } },
  { path: '/publications', label: { zh: '發表', en: 'Publications' } },
  { path: '/join/undergrad', label: { zh: '加入我們', en: 'Join Us' } },
  { path: '/industry', label: { zh: '產學合作', en: 'Industry' } },
  { path: '/contact', label: { zh: '聯絡', en: 'Contact' } },
]

const PILL = 'inline-flex items-center rounded-full bg-ios-card px-4 py-2 text-sm font-medium text-ios-label hover:opacity-70'

/** The result opened last, so that coming back continues from it */
let lastOpened: string | null = null

/** Query string of a search; '' for none */
const queryString = (q: string, type?: SearchType | null) => {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (q && type) params.set('type', type)
  const s = params.toString()
  return s && `?${s}`
}

const Marked: React.FC<{ text: string; marks: string[] }> = ({ text, marks }) => (
  <>
    {highlight(text, marks).map((p, i) =>
      p.hit ? (
        <mark key={i} className="tag-blue rounded-[4px]">
          <ChemText text={p.text} />
        </mark>
      ) : (
        <ChemText key={i} text={p.text} />
      ),
    )}
  </>
)

const Result: React.FC<{ hit: Hit; lang: Lang }> = ({ hit: { entry, marks }, lang }) => {
  const { t, to } = useLang()
  const outside = /^https?:/.test(entry.href)
  const [path, hash] = entry.href.split('#')
  const text = snippet(entry.texts.map((x) => pick(x, lang)).filter(Boolean), marks)
  const Icon = outside ? ExternalLink : ArrowRight
  return (
    <li className="first:rounded-t-card last:rounded-b-card">
      <a
        href={outside ? entry.href : to(path) + (hash ? `#${hash}` : '')}
        {...(outside ? { target: '_blank', rel: 'noreferrer' } : {})}
        data-result={entry.href}
        onClick={() => (lastOpened = entry.href)}
        className="group flex items-start gap-4 rounded-[inherit] px-5 py-4 outline-offset-[-3px] hover:bg-ios-fill4"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-medium leading-snug text-ios-label [overflow-wrap:anywhere]">
            <Marked text={t(entry.title)} marks={marks} />
            {outside ? <span className="sr-only">{t({ zh: '（在新分頁開啟論文）', en: ' (opens the paper in a new tab)' })}</span> : null}
          </span>
          {entry.meta ? (
            <span className="mt-1 block text-xs text-ios-label2">
              <Marked text={t(entry.meta)} marks={marks} />
            </span>
          ) : null}
          {text ? (
            <span className="mt-1.5 line-clamp-2 text-sm text-ios-label2">
              <Marked text={text} marks={marks} />
            </span>
          ) : null}
        </span>
        <Icon className="mt-1 h-4 w-4 flex-shrink-0 text-ios-label2 group-hover:text-ios-blue" aria-hidden="true" />
      </a>
    </li>
  )
}

const SearchPage: React.FC = () => {
  const { t, to, lang } = useLang()
  const navigate = useNavigate()
  const arrival = useNavigationType()
  const { pathname, search: currentSearch } = useLocation()

  // While this page fades out the address already belongs to the next one; keep showing the results
  const here = pageOfPath(pathname)?.section === 'search'
  const kept = useRef(currentSearch)
  if (here) kept.current = currentSearch
  const params = new URLSearchParams(kept.current)
  const urlQuery = params.get('q') ?? ''
  const urlType = params.get('type')

  /** What the field shows, and the part of it that is searched (not a half-composed Chinese character) */
  const [text, setText] = useState(urlQuery)
  const [query, setQuery] = useState(urlQuery)
  const [seenUrl, setSeenUrl] = useState(urlQuery)
  /** The search this page itself wrote into the address last */
  const written = useRef(urlQuery)
  if (urlQuery !== seenUrl) {
    // The address changed: by a link or the back button, or by the field itself
    setSeenUrl(urlQuery)
    if (urlQuery !== written.current) {
      written.current = urlQuery
      setText(urlQuery)
      setQuery(urlQuery)
    }
  }

  const field = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const composing = useRef(false)
  const timer = useRef(0)
  /** A kind of result has just been chosen; its list starts at the top */
  const choosing = useRef(false)

  const hits = useMemo(() => search(query), [query])
  const groups = useMemo(
    () => SEARCH_TYPES.map((x) => ({ ...x, hits: hits.filter((h) => h.entry.type === x.id) })).filter((g) => g.hits.length),
    [hits],
  )
  const alone = useMemo(() => (hits.length ? [] : wordsThatMatch(query)), [hits, query])
  const type = groups.length > 1 ? (groups.find((g) => g.id === urlType)?.id ?? null) : null
  const searching = isSearchable(query)

  const address = (q: string, kind?: SearchType | null) => pathInLang('/search/', lang) + queryString(q, kind)

  /** Writes the search into the address, in place of the current history entry */
  const save = (q: string) => {
    clearTimeout(timer.current)
    const wanted = q.trim()
    if (!here || wanted === written.current) return
    written.current = wanted
    navigate(address(wanted, type), { replace: true })
  }
  const latest = useRef(save)
  latest.current = save

  const change = (value: string) => {
    setText(value)
    clearTimeout(timer.current)
    if (composing.current) return
    setQuery(value)
    // Not on every letter: browsers limit how often the address may change
    timer.current = window.setTimeout(() => latest.current(value), 300)
  }

  const focusField = () => field.current?.focus({ preventScroll: true })

  useLayoutEffect(() => {
    // Back from a result: continue at that result. Otherwise the field is ready for typing
    const links = [...(list.current?.querySelectorAll<HTMLElement>('[data-result]') ?? [])]
    const back = arrival === 'POP' && links.find((a) => a.dataset.result === lastOpened)
    if (back) back.focus({ preventScroll: true })
    else focusField()
    lastOpened = null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  useLayoutEffect(() => {
    const button = document.getElementById(`search-type-${type ?? 'all'}`)
    // On phones the kinds of result are one row that scrolls sideways: keep the chosen one in view
    if (button) button.parentElement!.scrollLeft = button.offsetLeft - button.parentElement!.offsetLeft - 60
    if (!choosing.current) return
    choosing.current = false
    window.scrollTo({ top: 0, behavior: 'instant' })
    // "Show all" disappears when used; focus goes to the button that now holds the choice
    button?.focus({ preventScroll: true })
  }, [type])

  /** Arrow keys walk through the results; Tab works as everywhere */
  const onArrow = (e: React.KeyboardEvent) => {
    if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.nativeEvent.isComposing) return
    const stops = [field.current!, ...(list.current?.querySelectorAll<HTMLElement>('[data-result]') ?? [])]
    const at = stops.indexOf(document.activeElement as HTMLElement)
    const next = stops[at + (e.key === 'ArrowDown' ? 1 : -1)]
    if (at < 0 || !next) return
    e.preventDefault()
    next.focus({ preventScroll: true })
    next.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  const showType = (kind: SearchType | null) => {
    save(text)
    choosing.current = true
    navigate(address(text.trim(), kind))
  }

  const chip = (id: SearchType | null, label: string, count: number) => (
    <button
      key={id ?? 'all'}
      id={`search-type-${id ?? 'all'}`}
      type="button"
      aria-pressed={type === id}
      onClick={() => type !== id && showType(id)}
      className={`flex-shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        type === id ? 'bg-ios-label text-ios-card' : 'bg-ios-fill text-ios-label2 hover:text-ios-label'
      }`}
    >
      {label}
      <span className="ml-1 font-normal">{count}</span>
    </button>
  )

  /** A link that makes a search; from the keyboard, focus returns to the field */
  const suggestion = (word: string) => (
    <a key={word} href={to('/search') + queryString(word)} onClick={(e) => e.detail === 0 && focusField()} className={PILL}>
      {word}
    </a>
  )

  const pageLinks = (
    <div>
      <h2 className="t-card text-ios-label">{t({ zh: '或直接前往', en: 'Or go straight to' })}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {PAGES.map((p) => (
          <a key={p.path} href={to(p.path)} className={PILL}>
            {t(p.label)}
          </a>
        ))}
      </div>
    </div>
  )

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-5xl" onKeyDown={onArrow}>
        <SectionHeader title={t({ zh: '搜尋', en: 'Search' })} />

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            save(text)
            // Puts the on-screen keyboard away, so the results can be seen
            if (window.matchMedia('(pointer: coarse)').matches) field.current?.blur()
          }}
        >
          <div className="relative">
            <label htmlFor={SEARCH_FIELD} className="sr-only">
              {t({ zh: '搜尋整個網站', en: 'Search the whole site' })}
            </label>
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ios-label2" aria-hidden="true" />
            <input
              ref={field}
              id={SEARCH_FIELD}
              type="search"
              value={text}
              onChange={(e) => change(e.target.value)}
              onCompositionStart={() => (composing.current = true)}
              onCompositionEnd={(e) => {
                composing.current = false
                change(e.currentTarget.value)
              }}
              onBlur={() => save(text)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              placeholder={t({ zh: '研究、論文、題目、技術…', en: 'Research, papers, topics…' })}
              className="w-full rounded-full bg-ios-card py-4 pl-[3.25rem] pr-14 text-[17px] text-ios-label outline-none ring-1 ring-inset ring-ios-sep placeholder:text-ios-label2 focus:ring-2 focus:ring-ios-blue [&::-webkit-search-cancel-button]:appearance-none"
            />
            {text ? (
              <button
                type="button"
                onClick={() => {
                  change('')
                  save('')
                  focusField()
                }}
                aria-label={t({ zh: '清除搜尋', en: 'Clear search' })}
                className="absolute right-2.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ios-label2 hover:bg-ios-fill"
              >
                <X className="h-5 w-5" />
              </button>
            ) : null}
          </div>
        </form>

        <p className="mt-4 px-1 text-sm text-ios-label2 [overflow-wrap:anywhere]" aria-live="polite">
          {!searching
            ? t({ zh: '中文或英文都可以，兩種語言的內容會一起搜尋。', en: 'Search in English or Chinese; both languages are covered.' })
            : hits.length
              ? t({
                  zh: `「${query.trim()}」共有 ${hits.length} 筆結果`,
                  en: `${hits.length} ${hits.length === 1 ? 'result' : 'results'} for “${query.trim()}”`,
                })
              : t({ zh: `找不到「${query.trim()}」的相關內容`, en: `Nothing found for “${query.trim()}”` })}
        </p>

        <div ref={list}>
          {!searching ? (
            <div className="mt-10 space-y-10">
              <div>
                <h2 className="t-card text-ios-label">{t({ zh: '試試這些', en: 'Try one of these' })}</h2>
                <div className="mt-3 flex flex-wrap gap-2">{SUGGESTIONS.map((s) => suggestion(t(s)))}</div>
              </div>
              {pageLinks}
              <p className="hidden text-sm text-ios-label2 [@media(hover:hover)_and_(pointer:fine)]:block">
                {t({ zh: '在任何頁面按 ', en: 'Press ' })}
                <kbd className="rounded-[6px] bg-ios-fill px-2 py-0.5 font-sans font-semibold text-ios-label">/</kbd>
                {t({ zh: ' 鍵就能開啟搜尋。', en: ' on any page to open search.' })}
              </p>
            </div>
          ) : null}

          {searching && !hits.length ? (
            <div className="mt-8 space-y-10">
              <div>
                <h2 className="t-card text-ios-label">
                  {alone.length ? t({ zh: '分開搜尋', en: 'Search for one word' }) : t({ zh: '換個關鍵字試試', en: 'Try another word' })}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">{(alone.length ? alone : SUGGESTIONS.map((s) => t(s))).map(suggestion)}</div>
              </div>
              {pageLinks}
              <p className="text-ios-label2">
                {t({ zh: '還是找不到？', en: 'Still not there? ' })}
                <a href={to('/contact')} className="font-semibold text-ios-blue hover:opacity-70">
                  {t({ zh: '來信問我們', en: 'Ask us by email' })} ›
                </a>
              </p>
            </div>
          ) : null}

          {groups.length > 1 ? (
            <div
              className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
              role="group"
              aria-label={t({ zh: '依類別篩選', en: 'Filter by category' })}
            >
              {chip(null, t({ zh: '全部', en: 'All' }), hits.length)}
              {groups.map((g) => chip(g.id, t(g.label), g.hits.length))}
            </div>
          ) : null}

          {groups
            .filter((g) => !type || g.id === type)
            .map((g) => {
              const all = type === g.id || groups.length === 1 || g.hits.length <= FIRST + 1
              return (
                <section key={g.id} className="mt-10" aria-labelledby={`search-group-${g.id}`}>
                  <h2 id={`search-group-${g.id}`} className="t-card mb-3 px-1 text-ios-label">
                    {t(g.label)} <span className="text-sm font-normal text-ios-label2">· {g.hits.length}</span>
                  </h2>
                  <ul className="divide-y divide-ios-sep rounded-card bg-ios-card">
                    {(all ? g.hits : g.hits.slice(0, FIRST)).map((h, i) => (
                      <Result key={h.entry.href + i} hit={h} lang={lang} />
                    ))}
                  </ul>
                  {all ? null : (
                    <button
                      type="button"
                      onClick={() => showType(g.id)}
                      className="mt-3 px-1 py-1 text-sm font-semibold text-ios-blue hover:opacity-70"
                    >
                      {t({ zh: `看全部 ${g.hits.length} 筆${g.label.zh}`, en: `Show all ${g.hits.length} ${g.label.en.toLowerCase()}` })} ›
                    </button>
                  )}
                </section>
              )
            })}
        </div>
      </div>
    </div>
  )
}

export default SearchPage
