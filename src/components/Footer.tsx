/**
 * Footer: who and where the lab is, links to every page, and the site information.
 * Its edges line up with the page above.
 */
import React from 'react'
import { useLang } from '../lib/i18n'
import { lab } from '../data/lab'
import { LAB_EMAIL } from './audience/shared'

const COLUMNS = [
  {
    title: { zh: '認識實驗室', en: 'The lab' },
    links: [
      { path: '/research', label: { zh: '研究', en: 'Research' } },
      { path: '/publications', label: { zh: '發表', en: 'Publications' } },
      { path: '/people', label: { zh: '成員', en: 'People' } },
      { path: '/news', label: { zh: '最新消息', en: 'News' } },
    ],
  },
  {
    title: { zh: '加入與合作', en: 'Work with us' },
    links: [
      { path: '/join/undergrad', label: { zh: '大學部專題', en: 'Undergraduate projects' } },
      { path: '/join/graduate', label: { zh: '碩士／博士班', en: 'Master’s & PhD' } },
      { path: '/industry', label: { zh: '產學合作', en: 'Industry' } },
      { path: '/contact', label: { zh: '聯絡我們', en: 'Contact' } },
    ],
  },
]

const SITE_LINKS = [
  { path: '/search', label: { zh: '搜尋', en: 'Search' } },
  { path: '/privacy', label: { zh: '隱私與網站說明', en: 'Privacy & site info' } },
]

const Footer: React.FC<{ home?: boolean }> = ({ home = false }) => {
  const { t, to } = useLang()
  return (
    <footer className="mt-24 bg-ios-card">
      <div className={`pb-10 pt-12 ${home ? 'home-frame' : 'container mx-auto px-4'}`}>
        <div className={`mx-auto ${home ? '' : 'max-w-5xl'}`}>
          <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="text-[15px] text-ios-label2">
              <p lang="en" className="t-section text-ios-label">KSWang Lab</p>
              <p className="mt-2 text-ios-label">{t({ zh: '王冠勛博士實驗室', en: 'The laboratory of Dr. Kuan-Syun Wang' })}</p>
              <p>{t(lab.affiliation)}</p>
              <p className="mt-3">{t(lab.address)}</p>
              <p>
                <a href={`mailto:${LAB_EMAIL}`} className="inline-block py-1 text-ios-blue hover:underline">{LAB_EMAIL}</a>
              </p>
            </div>
            <nav aria-label={t({ zh: '頁尾導覽', en: 'Footer' })} className="grid grid-cols-2 gap-x-6 gap-y-8">
              {COLUMNS.map((c) => (
                <div key={t(c.title)}>
                  <h2 className="text-[15px] font-semibold text-ios-label">{t(c.title)}</h2>
                  <ul className="mt-2">
                    {c.links.map((l) => (
                      <li key={l.path}>
                        <a href={to(l.path)} className="inline-block py-1.5 text-[15px] text-ios-label2 hover:text-ios-label hover:underline">
                          {t(l.label)}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 text-sm text-ios-label2">
            <span className="w-full py-1.5 sm:mr-auto sm:w-auto">© {new Date().getFullYear()} KSWang Lab</span>
            {SITE_LINKS.map((l) => (
              <a key={l.path} href={to(l.path)} className="inline-block py-1.5 hover:text-ios-label hover:underline">{t(l.label)}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
