import { createRoot } from 'react-dom/client'
import './shadcn.css'
import './ios27.css'
import App from './App'
import { BASE, withSlash } from './lib/sections'

// Old links used hash URLs (…/#/research). Move them to the real path before the app starts.
if (location.hash.startsWith('#/')) {
  const [path, query] = location.hash.slice(1).split('?')
  history.replaceState(null, '', BASE + withSlash(path) + (location.search || (query ? `?${query}` : '')))
}

const root = createRoot(document.getElementById('app')!)
root.render(<App />)
