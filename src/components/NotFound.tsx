/**
 * Shown for an address that matches no page. The address stays in the bar, so a typo can be fixed.
 */
import React from 'react'
import SectionHeader from './SectionHeader'
import { useLang } from '../lib/i18n'

const NotFound: React.FC = () => {
  const { t, to } = useLang()
  const links = [
    { path: '/', label: { zh: '回首頁', en: 'Home' } },
    { path: '/research', label: { zh: '研究', en: 'Research' } },
    { path: '/publications', label: { zh: '發表', en: 'Publications' } },
    { path: '/join/undergrad', label: { zh: '加入我們', en: 'Join Us' } },
    { path: '/contact', label: { zh: '聯絡', en: 'Contact' } },
  ]
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          title={t({ zh: '找不到這個頁面', en: 'Page not found' })}
          subtitle={t({
            zh: '網址可能打錯了，或頁面已經移動。可以從下面的頁面繼續看。',
            en: 'The address may be mistyped, or the page may have moved. Try one of these pages instead.',
          })}
        />
        <div className="flex flex-wrap gap-3">
          {links.map((l, i) => (
            <a
              key={l.path}
              href={to(l.path)}
              className={`rounded-full px-5 py-2.5 font-semibold hover:opacity-80 ${
                i === 0 ? 'bg-ios-blue text-white' : 'bg-ios-fill text-ios-label'
              }`}
            >
              {t(l.label)}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

export default NotFound
