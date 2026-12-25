/**
 * AudienceGateway
 * Four entry cards on the home page so each kind of visitor finds its page in one click.
 */
import React from 'react'
import { ArrowRight, Building2, GraduationCap, Handshake, School } from 'lucide-react'
import { useLang } from '../../lib/i18n'

const entries = [
  {
    path: '/join/undergrad',
    icon: School,
    who: { zh: '我是大學生', en: 'Undergraduates' },
    title: { zh: '做專題、提早體驗研究', en: 'Research projects for undergrads' },
  },
  {
    path: '/join/graduate',
    icon: GraduationCap,
    who: { zh: '我是研究生／考生', en: 'Graduate applicants' },
    title: { zh: '碩博士班研究方向與申請', en: 'Master’s & PhD topics and admission' },
  },
  {
    path: '/industry',
    icon: Building2,
    who: { zh: '我是廠商', en: 'Industry partners' },
    title: { zh: '技術能量與產學合作', en: 'Technologies and collaboration' },
  },
  {
    path: '/contact',
    query: '?type=academic',
    icon: Handshake,
    who: { zh: '我是研究人員', en: 'Researchers' },
    title: { zh: '一起提案或交換樣品', en: 'Share samples or propose together' },
  },
]

const AudienceGateway: React.FC = () => {
  const { t, to } = useLang()
  return (
  <div className="mt-8 grid gap-4 sm:grid-cols-2">
    {entries.map(({ path, query = '', icon: Icon, who, title }) => (
      <a
        key={path}
        href={to(path) + query}
        className="group flex items-center gap-4 rounded-card border border-transparent bg-ios-card p-4 text-left lg:p-7 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ios-blue"
      >
        <span
          className="tag-blue inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-[14px]"
        >
          <Icon className="h-6 w-6" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-xs font-medium text-ios-label2 lg:text-sm">{t(who)}</span>
          <span className="block font-semibold text-ios-label lg:text-xl">{t(title)}</span>
        </span>
        <ArrowRight className="h-4 w-4 text-ios-label3 transition-transform group-hover:translate-x-1" />
      </a>
    ))}
  </div>
  )
}

export default AudienceGateway
