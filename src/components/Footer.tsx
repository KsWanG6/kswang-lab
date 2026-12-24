/**
 * Footer: lab name, one-line description and contact email. Its edges line up with the page above.
 */
import React from 'react'
import { useLang } from '../lib/i18n'
import { LAB_EMAIL } from './audience/shared'

const Footer: React.FC<{ home?: boolean }> = ({ home = false }) => {
  const { t } = useLang()
  return (
    <footer className="mt-20">
      <div className={`pb-12 pt-8 ${home ? 'home-frame' : 'container mx-auto px-4'}`}>
        <div className={`mx-auto flex flex-col items-center justify-between gap-4 text-sm text-ios-label2 md:flex-row ${home ? '' : 'max-w-5xl'}`}>
          <div className="text-center md:text-left">
            <p lang="en" className="t-section text-ios-label">KSWang Lab</p>
            <p>
              {t({
                zh: '光電感測、奈米材料與高分子–生醫界面',
                en: 'Optoelectronic sensing, nanomaterials and polymer biointerfaces',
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
