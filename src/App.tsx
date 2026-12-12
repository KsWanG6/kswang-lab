import { BrowserRouter, Route, Routes } from 'react-router'
import HomePage from './pages/Home'
import { LangProvider } from './lib/i18n'
import { BASE } from './lib/sections'

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter basename={BASE || undefined}>
        <Routes>
          <Route path="*" element={<HomePage />} />
        </Routes>
      </BrowserRouter>
    </LangProvider>
  )
}
