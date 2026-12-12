/**
 * AudienceGateway
 * Three entry cards on the home page so each visitor type finds its page in one click.
 */
import React from 'react'
import { ArrowRight, Building2, GraduationCap, School } from 'lucide-react'
import { useLang } from '../../lib/i18n'

interface AudienceGatewayProps {
  /** Navigate to a section id (e.g. 'join:undergrad', 'industry') */
  onNavigate?: (section: string) => void
}

const entries = [
  {
    id: 'join:undergrad',
    icon: School,
    who: { zh: '我是大學生', en: 'Undergraduates' },
    title: { zh: '做專題、提早體驗研究', en: 'Research projects for undergrads' },
    tint: 'bg-ios-blue',
  },
  {
    id: 'join:graduate',
    icon: GraduationCap,
    who: { zh: '我是研究生／考生', en: 'Graduate applicants' },
    title: { zh: '碩博士班研究方向與申請', en: 'Master’s & PhD topics and admission' },
    tint: 'bg-ios-purple',
  },
  {
    id: 'industry',
    icon: Building2,
    who: { zh: '我是廠商', en: 'Industry partners' },
    title: { zh: '技術能量與產學合作', en: 'Technologies and collaboration' },
    tint: 'bg-ios-pink',
  },
]

const AudienceGateway: React.FC<AudienceGatewayProps> = ({ onNavigate }) => {
  const { t } = useLang()
  return (
  <div className="mt-8 grid gap-4 sm:grid-cols-3">
    {entries.map(({ id, icon: Icon, who, title, tint }) => (
      <button
        key={id}
        type="button"
        onClick={() => onNavigate?.(id)}
        className="group flex items-center gap-4 rounded-card border border-transparent bg-ios-card p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ios-blue"
      >
        <span
          className={`inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-[12px] ${tint} text-white shadow`}
        >
          <Icon className="h-6 w-6" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-xs font-medium text-ios-label2">{t(who)}</span>
          <span className="block font-semibold text-ios-label">{t(title)}</span>
        </span>
        <ArrowRight className="h-4 w-4 text-ios-label3 transition-transform group-hover:translate-x-1" />
      </button>
    ))}
  </div>
  )
}

export default AudienceGateway
