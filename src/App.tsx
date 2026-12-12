import { HashRouter, Route, Routes } from 'react-router'
import HomePage from './pages/Home'
import { LangProvider } from './lib/i18n'

export default function App() {
  return (
    <LangProvider>
      <HashRouter>
        <Routes>
          <Route path="*" element={<HomePage />} />
        </Routes>
      </HashRouter>
    </LangProvider>
  )
}
