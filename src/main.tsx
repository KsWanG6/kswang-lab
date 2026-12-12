import { createRoot } from 'react-dom/client'
import './shadcn.css'
import './ios27.css'
import App from './App'
import { BASE } from './lib/sections'

// Old links used hash URLs (…/#/research). Move them to the real path before the app starts.
if (location.hash.startsWith('#/')) {
  history.replaceState(null, '', BASE + location.hash.slice(1) + location.search)
}

const root = createRoot(document.getElementById('app')!)
root.render(<App />)
