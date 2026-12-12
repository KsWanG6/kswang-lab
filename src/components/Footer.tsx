/**
 * Footer: lab name, one-line description and contact email.
 */
import React from 'react'
import { useLang } from '../lib/i18n'
import { LAB_EMAIL } from './audience/shared'

const Footer: React.FC = () => {
  const { t } = useLang()
  return (
    <footer className="mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 text-sm text-ios-label2 md:flex-row">
          <div className="text-center md:text-left">
            <p className="font-semibold text-ios-label">KSWang Lab</p>
            <p>
              {t({
                zh: '光電感測、奈米材料與高分子–生醫界面',
                en: 'Opto-electric sensing, nanomaterials and polymer-bio interfaces',
              })}
            </p>
          </div>
          <p className="text-center md:text-right">
            Email:{' '}
            <a href={`mailto:${LAB_EMAIL}`} className="text-ios-blue hover:opacity-70">
              {LAB_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
