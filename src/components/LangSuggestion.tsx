/**
 * Offers the English site to visitors on a Chinese page whose browser is not set to Chinese and
 * who have not picked a language yet. It is an offer rather than an automatic switch, because
 * search engines browse in English and would otherwise never see the Chinese pages.
 */
import React, { useState } from 'react'
import { X } from 'lucide-react'
import { saveLang, savedLang, useLang } from '../lib/i18n'

const LangSuggestion: React.FC = () => {
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(() => !savedLang() && !navigator.language?.toLowerCase().startsWith('zh'))
  if (!open || lang === 'en') return null
  return (
    <aside
      lang="en"
      aria-label="Language"
      className="absolute left-1/2 top-[4.75rem] z-40 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-ios-card py-1 pl-4 pr-1 text-[15px] shadow-md sm:top-[5.75rem]"
    >
      <button type="button" onClick={() => setLang('en')} className="py-1 font-semibold text-ios-blue hover:underline">
        View this site in English ›
      </button>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => {
          saveLang('zh')
          setOpen(false)
        }}
        className="flex h-8 w-8 items-center justify-center rounded-full text-ios-label2 hover:bg-ios-fill"
      >
        <X className="h-4 w-4" />
      </button>
    </aside>
  )
}

export default LangSuggestion
