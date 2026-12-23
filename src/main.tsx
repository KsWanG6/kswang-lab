import { createRoot } from 'react-dom/client'
import './shadcn.css'
import './ios27.css'
import App from './App'
import { saveLang, savedLang } from './lib/i18n'
import { BASE, langOfPath, pathInLang, stripBase, withSlash } from './lib/sections'

/**
 * Tidy the address before the app starts, so old links keep working:
 * - hash URLs (…/#/research) become the real path
 * - ?lang=en / ?lang=zh becomes the page in that language (/en/research/)
 * - a visitor who chose English earlier gets the English page
 */
function tidyUrl() {
  let path = stripBase(location.pathname)
  let query = location.search
  let { hash } = location
  if (hash.startsWith('#/')) {
    const [p, q] = hash.slice(1).split('?')
    path = p
    query = query || (q ? `?${q}` : '')
    hash = ''
  }
  const params = new URLSearchParams(query)
  const asked = params.get('lang')
  params.delete('lang')
  if (asked === 'en' || asked === 'zh') {
    saveLang(asked)
    path = pathInLang(path, asked)
  } else if (langOfPath(path) === 'zh' && savedLang() === 'en') {
    path = pathInLang(path, 'en')
  }
  const rest = params.toString()
  const url = BASE + withSlash(path) + (rest ? `?${rest}` : '') + hash
  if (url !== location.pathname + location.search + location.hash) history.replaceState(history.state, '', url)
}
tidyUrl()

const root = createRoot(document.getElementById('app')!)
root.render(<App />)
