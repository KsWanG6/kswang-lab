/**
 * Privacy and site information: what the site stores, who hosts it, accessibility and image notes.
 * Keep it true: update it before adding visitor statistics or any outside service.
 */
import React from 'react'
import SectionHeader from '../SectionHeader'
import { Reveal } from '../motion/primitives'
import { LAB_EMAIL } from '../audience/shared'
import { T, useLang } from '../../lib/i18n'

/** Change this whenever the text below changes */
const UPDATED = '2026-12-25'

const PARTS: { title: T; items: T[] }[] = [
  {
    title: { zh: '我們不追蹤你', en: 'We do not track you' },
    items: [
      { zh: '本站不使用 cookie、廣告或訪客追蹤程式，也不需要註冊帳號。', en: 'This site uses no cookies, advertising or visitor tracking, and has no accounts.' },
      {
        zh: '你選擇的語言、深淺色模式與捲動位置只存在你自己的瀏覽器裡，清除瀏覽資料就會消失。',
        en: 'Your language, light or dark mode and scroll position are kept only in your own browser, and disappear when you clear its data.',
      },
      {
        zh: '站內搜尋在你的裝置上執行，搜尋的文字不會傳給我們。',
        en: 'Site search runs on your device; what you search for is not sent to us.',
      },
    ],
  },
  {
    title: { zh: '你寄來的信', en: 'Email you send us' },
    items: [
      {
        zh: '聯絡頁的表單只幫你把信寫好，再交給你自己的信箱寄出；網站不會收到或保存內容。',
        en: 'The form on the contact page only prepares the email for your own mail service to send; the site neither receives nor stores it.',
      },
      {
        zh: '你在信中提供的姓名、學經歷或合作資料，只用來回覆與評估你的申請或合作。想要我們刪除，來信告知即可。',
        en: 'Names, CVs or project details in your email are used only to reply and to consider your application or proposal. Email us if you want them deleted.',
      },
    ],
  },
  {
    title: { zh: '網站主機與外部連結', en: 'Hosting and links' },
    items: [
      {
        zh: '本站放在 GitHub Pages。GitHub 會基於安全需要記錄訪客的 IP 位址，依其隱私權聲明處理。',
        en: 'The site is hosted on GitHub Pages. GitHub logs visitors’ IP addresses for security, under its own privacy statement.',
      },
      {
        zh: '論文、地圖與 Google Scholar 等連結會離開本站，適用對方的規定。',
        en: 'Links to papers, maps and Google Scholar leave this site and follow those services’ own terms.',
      },
    ],
  },
  {
    title: { zh: '無障礙', en: 'Accessibility' },
    items: [
      {
        zh: '全站可以只用鍵盤操作，並支援深色模式。如果你的裝置設定了「減少動態效果」，動畫會自動關閉。',
        en: 'The whole site works with a keyboard and has a dark mode. If your device is set to reduce motion, animations are switched off.',
      },
      {
        zh: '遇到無法閱讀或操作的地方，請來信告訴我們。',
        en: 'If something cannot be read or used, please email us.',
      },
    ],
  },
  {
    title: { zh: '圖片與內容', en: 'Pictures and content' },
    items: [
      {
        zh: '研究插圖與動畫是依研究內容繪製的示意圖，並非實際照片或量測數據。',
        en: 'Research illustrations and animations are schematic drawings, not photographs or measured data.',
      },
      {
        zh: '論文著作權屬於各出版社。引用本站文字或圖片前，請先來信。',
        en: 'Copyright in the papers belongs to their publishers. Please email us before reusing text or pictures from this site.',
      },
    ],
  },
]

const PrivacyPage: React.FC = () => {
  const { t } = useLang()
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          title={t({ zh: '隱私與網站說明', en: 'Privacy & site information' })}
          subtitle={t({
            zh: '這個網站會存什麼、不會存什麼，以及內容的使用方式。',
            en: 'What this site stores, what it does not, and how its content may be used.',
          })}
        />
        <div className="max-w-3xl space-y-10">
          {PARTS.map((part) => (
            <Reveal key={t(part.title)} y={16}>
              <h2 className="t-card text-ios-label">{t(part.title)}</h2>
              {part.items.map((x) => (
                <p key={t(x)} className="mt-3 leading-relaxed text-ios-label2">{t(x)}</p>
              ))}
            </Reveal>
          ))}
        </div>
        <p className="mt-10 text-sm text-ios-label2">
          {t({ zh: '聯絡信箱：', en: 'Contact: ' })}
          <a href={`mailto:${LAB_EMAIL}`} className="text-ios-blue underline hover:opacity-70">{LAB_EMAIL}</a>
          <span className="mx-2" aria-hidden="true">·</span>
          {t({ zh: '更新於', en: 'Updated' })} {UPDATED}
        </p>
      </div>
    </div>
  )
}

export default PrivacyPage
