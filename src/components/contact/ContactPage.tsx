/**
 * Contact page: who to write to and where the lab is, beside a form that prepares the email.
 * The site has no server, so the form never sends anything itself: it opens the visitor's own mail
 * program or Gmail with everything filled in, or copies the text.
 * /contact/?type=industry opens the form with that kind of enquiry chosen; &about=<id> also names a
 * topic (data/recruitment.ts) or a technology (data/industry.ts).
 */
import React, { useRef, useState } from 'react'
import { Check, Copy, ExternalLink, Mail, MapPin } from 'lucide-react'
import { useLocation } from 'react-router'
import SectionHeader from '../SectionHeader'
import { Reveal } from '../motion/primitives'
import { LAB_EMAIL } from '../audience/shared'
import { CopyEmailButton, mailtoApply } from '../audience/JoinParts'
import { technologies } from '../../data/industry'
import { lab } from '../../data/lab'
import { topics } from '../../data/recruitment'
import { Bi, Lang, T, pick, useLang } from '../../lib/i18n'

interface Kind {
  id: string
  label: Bi
  /** Start of the subject line */
  subject: Bi
  /** Label of the second field: school or company */
  from: Bi
  fromExample: Bi
  /** Points worth mentioning; put into the message box */
  outline: Bi
  /** Page to read first */
  more: { path: string; label: Bi }
}

const KINDS: Kind[] = [
  {
    id: 'undergrad',
    label: { zh: '大學部專題', en: 'Undergraduate project' },
    subject: { zh: '【專題詢問】', en: '[Undergraduate project]' },
    from: { zh: '學校與系級', en: 'University, department and year' },
    fromExample: { zh: '例如：○○大學化學系二年級', en: 'e.g. Chemistry, second year' },
    outline: {
      zh: '・感興趣的題目：\n・可開始時間：\n・每週可投入時間：\n・相關修課或實驗經驗：',
      en: '- Topic I am interested in:\n- When I can start:\n- Hours per week:\n- Relevant courses or lab experience:',
    },
    more: { path: '/join/undergrad', label: { zh: '先看開放題目與加入流程', en: 'See open topics and how to join' } },
  },
  {
    id: 'graduate',
    label: { zh: '碩士／博士班', en: 'Master’s / PhD' },
    subject: { zh: '【研究所詢問】', en: '[Graduate application]' },
    from: { zh: '目前學校與系所', en: 'Current university and department' },
    fromExample: { zh: '例如：○○大學材料工程系', en: 'e.g. Materials Engineering' },
    outline: {
      zh: '・申請身分（碩士／博士）：\n・預計入學管道與年度：\n・研究興趣與經驗：',
      en: '- Applying for (Master’s / PhD):\n- Planned admission route and year:\n- Research interests and experience:',
    },
    more: { path: '/join/graduate', label: { zh: '先看申請步驟與開放題目', en: 'See how to apply and the open topics' } },
  },
  {
    id: 'industry',
    label: { zh: '產學合作', en: 'Industry' },
    subject: { zh: '【產學合作】', en: '[Industry collaboration]' },
    from: { zh: '公司與部門', en: 'Company and department' },
    fromExample: { zh: '例如：○○公司研發部', en: 'e.g. R&D department' },
    outline: {
      zh: '・產品或製程背景：\n・想解決的問題：\n・希望的合作方式與時程：\n（機密內容請先不要寫，簽署 NDA 後再談）',
      en: '- Product or process background:\n- Problem to solve:\n- Preferred form of collaboration and timeline:\n(Please leave out confidential details until an NDA is signed)',
    },
    more: { path: '/industry', label: { zh: '先看技術項目與合作方式', en: 'See technologies and ways to work together' } },
  },
  {
    id: 'academic',
    label: { zh: '學術合作', en: 'Academic collaboration' },
    subject: { zh: '【研究合作】', en: '[Research collaboration]' },
    from: { zh: '單位與職稱', en: 'Institution and position' },
    fromExample: { zh: '例如：○○大學助理教授', en: 'e.g. Assistant Professor' },
    outline: {
      zh: '・我／我們團隊的研究方向：\n・我們能提供的資源（樣品、方法、儀器）：\n・希望一起完成的事：',
      en: '- What my group works on:\n- What we could bring (samples, methods, instruments):\n- What we hope to do together:',
    },
    more: { path: '/research', label: { zh: '先看研究主軸', en: 'See the research thrusts' } },
  },
  {
    id: 'other',
    label: { zh: '其他', en: 'Something else' },
    subject: { zh: '【網站來信】', en: '[Website enquiry]' },
    from: { zh: '單位（選填）', en: 'Organization (optional)' },
    fromExample: { zh: '', en: '' },
    outline: { zh: '', en: '' },
    more: { path: '/publications', label: { zh: '找論文？看發表列表', en: 'Looking for a paper? See publications' } },
  },
]

const gmail = (subject: string, body: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${LAB_EMAIL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

/** What the visitor clicked on before coming here, when it belongs to this kind of enquiry */
const askedAbout = (kind: Kind, id: string | null): Bi | null => {
  const list: { id: string; title: T }[] = kind.id === 'industry' ? technologies : kind.id === 'undergrad' || kind.id === 'graduate' ? topics : []
  const found = list.find((x) => x.id === id)
  return found ? { zh: pick(found.title, 'zh'), en: pick(found.title, 'en') } : null
}

/** The outline, with the topic or technology filled in */
const outlineOf = (kind: Kind, about: Bi | null, lang: Lang) => {
  const lines = pick(kind.outline, lang).split('\n')
  if (!about) return lines.join('\n')
  const name = about[lang]
  return (
    lang === 'en'
      ? [`- ${kind.id === 'industry' ? 'Technology' : 'Topic'} I am interested in: ${name}`, ...lines.filter((l) => !l.startsWith('- Topic'))]
      : [`・感興趣的${kind.id === 'industry' ? '技術' : '題目'}：${name}`, ...lines.filter((l) => !l.startsWith('・感興趣的題目'))]
  ).join('\n')
}

const FIELD =
  'mt-1.5 block w-full scroll-mt-32 rounded-[14px] border bg-ios-grouped px-4 py-3 text-[17px] text-ios-label placeholder:text-ios-label2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ios-blue'

const EmailForm: React.FC = () => {
  const { t, lang, to } = useLang()
  const asked = new URLSearchParams(useLocation().search)
  const [kind, setKind] = useState(KINDS.find((k) => k.id === asked.get('type')) ?? KINDS[KINDS.length - 1])
  const about = askedAbout(kind, asked.get('about'))
  const [name, setName] = useState('')
  const [from, setFrom] = useState('')
  /** null: still the outline of the chosen kind, in the page's language */
  const [typed, setTyped] = useState<string | null>(null)
  const [wrong, setWrong] = useState<{ name?: boolean; message?: boolean }>({})
  const [done, setDone] = useState<'opened' | 'copied' | 'failed' | null>(null)
  const nameField = useRef<HTMLInputElement>(null)
  const messageField = useRef<HTMLTextAreaElement>(null)

  const outline = outlineOf(kind, about, lang)
  const message = typed ?? outline
  const subject = `${pick(kind.subject, lang)}${lang === 'en' ? ' ' : ''}${[about?.[lang], name.trim(), from.trim()].filter(Boolean).join(lang === 'en' ? ' / ' : '／')}`
  const who = lang === 'en'
    ? `I am ${name.trim()}${from.trim() ? ` (${from.trim()})` : ''}.`
    : `我是${name.trim()}${from.trim() ? `（${from.trim()}）` : ''}。`
  const body = lang === 'en'
    ? `Dear Dr. Wang,\n\n${who}\n\n${message.trim()}\n\nBest regards,\n${name.trim()}`
    : `王老師您好：\n\n${who}\n\n${message.trim()}\n\n${name.trim()} 敬上`

  /** True when the required fields are filled in; otherwise shows what is missing and goes there */
  const ready = () => {
    const missing = { name: !name.trim(), message: !message.trim() || message.trim() === outline.trim() }
    setWrong(missing)
    const first = missing.name ? nameField.current : missing.message ? messageField.current : null
    first?.focus({ preventScroll: true })
    first?.scrollIntoView({ block: 'nearest' }) // clear of the fixed menu (scroll-mt)
    if (missing.name || missing.message) setDone(null)
    return !missing.name && !missing.message
  }

  const copy = async () => {
    if (!ready()) return
    try {
      await navigator.clipboard.writeText(`${t({ zh: '收件人：', en: 'To: ' })}${LAB_EMAIL}\n${t({ zh: '主旨：', en: 'Subject: ' })}${subject}\n\n${body}`)
      setDone('copied')
    } catch {
      setDone('failed')
    }
  }

  const note: Record<NonNullable<typeof done>, T> = {
    opened: {
      zh: '信件已經準備好，請在你的信箱按下傳送才算寄出。沒有開啟的話，可以改用 Gmail 或複製全文。',
      en: 'Your email is ready — press send in your mail program to deliver it. If nothing opened, use Gmail or copy the text.',
    },
    copied: { zh: '已複製收件人、主旨與內文，貼到你的信箱就能寄出。', en: 'Copied the address, subject and message. Paste them into your mail service to send.' },
    failed: { zh: `瀏覽器不允許複製，請直接寄信到 ${LAB_EMAIL}。`, en: `Your browser did not allow copying. Please write to ${LAB_EMAIL}.` },
  }

  return (
    <form
      noValidate
      aria-labelledby="contact-form-title"
      className="rounded-card bg-ios-card p-6 md:p-8"
      onSubmit={(e) => {
        e.preventDefault()
        if (!ready()) return
        window.location.href = mailtoApply(subject, body)
        setDone('opened')
      }}
    >
      <h2 id="contact-form-title" className="t-section text-ios-label">{t({ zh: '寫信給我們', en: 'Write to us' })}</h2>
      <p className="mt-2 text-[15px] text-ios-label2">
        {t({
          zh: '填好後會開啟你自己的信箱，確認內容再寄出。網站不會保存你填的資料。',
          en: 'This opens your own mail service, so you can check the email before sending. The site stores nothing you type.',
        })}
      </p>

      <fieldset className="mt-6">
        <legend className="font-semibold text-ios-label">{t({ zh: '你想聊什麼？', en: 'What is it about?' })}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <label
              key={k.id}
              className={`cursor-pointer rounded-full px-4 py-2 text-[15px] font-medium focus-within:ring-2 focus-within:ring-ios-blue focus-within:ring-offset-2 focus-within:ring-offset-[var(--backgrounds-card)] ${
                k === kind ? 'bg-ios-blue text-white' : 'bg-ios-fill text-ios-label hover:opacity-80'
              }`}
            >
              <input
                type="radio"
                name="kind"
                value={k.id}
                checked={k === kind}
                onChange={() => {
                  setKind(k)
                  setWrong({})
                  setDone(null)
                }}
                className="sr-only"
              />
              {t(k.label)}
            </label>
          ))}
        </div>
      </fieldset>
      <a href={to(kind.more.path)} className="mt-3 inline-block py-1 text-[15px] text-ios-blue hover:underline">
        {t(kind.more.label)} ›
      </a>

      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <label className="block font-semibold text-ios-label">
          {t({ zh: '姓名', en: 'Your name' })}
          <input
            ref={nameField}
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setWrong((w) => ({ ...w, name: false }))
            }}
            autoComplete="name"
            required
            aria-invalid={wrong.name || undefined}
            aria-describedby={wrong.name ? 'contact-name-error' : undefined}
            className={`${FIELD} font-normal ${wrong.name ? 'border-ios-pink' : 'border-ios-sep'}`}
          />
          {wrong.name ? (
            <span id="contact-name-error" className="mt-1.5 block text-sm font-normal text-ios-pink">{t({ zh: '請填寫姓名', en: 'Please enter your name' })}</span>
          ) : null}
        </label>
        <label className="block font-semibold text-ios-label">
          {t(kind.from)}
          <input
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            autoComplete="organization"
            placeholder={t(kind.fromExample)}
            className={`${FIELD} border-ios-sep font-normal`}
          />
        </label>
      </div>
      <label className="mt-5 block font-semibold text-ios-label">
        {t({ zh: '內容', en: 'Message' })}
        <textarea
          ref={messageField}
          rows={6}
          value={message}
          onChange={(e) => {
            setTyped(e.target.value)
            setWrong((w) => ({ ...w, message: false }))
          }}
          required
          aria-invalid={wrong.message || undefined}
          aria-describedby={wrong.message ? 'contact-message-error' : undefined}
          className={`${FIELD} font-normal leading-relaxed ${wrong.message ? 'border-ios-pink' : 'border-ios-sep'}`}
        />
        {wrong.message ? (
          <span id="contact-message-error" className="mt-1.5 block text-sm font-normal text-ios-pink">
            {t({ zh: '請寫下你的問題或補上各項內容', en: 'Please add your question or fill in the points above' })}
          </span>
        ) : null}
      </label>

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-ios-blue px-6 py-3 font-semibold text-white hover:opacity-80">
          <Mail className="h-4 w-4" /> {t({ zh: '開啟信箱寄信', en: 'Open in mail app' })}
        </button>
        <a
          href={gmail(subject, body)}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            if (ready()) setDone('opened')
            else e.preventDefault()
          }}
          className="inline-flex items-center gap-2 rounded-full bg-ios-fill px-5 py-3 font-semibold text-ios-label hover:opacity-80"
        >
          {t({ zh: '用 Gmail 開啟', en: 'Open in Gmail' })} <ExternalLink className="h-4 w-4" />
        </a>
        <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-full bg-ios-fill px-5 py-3 font-semibold text-ios-label hover:opacity-80">
          {done === 'copied' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {t({ zh: '複製全文', en: 'Copy text' })}
        </button>
      </div>
      <p role="status" className={done ? 'mt-4 rounded-[14px] bg-ios-fill px-4 py-3 text-[15px] text-ios-label' : 'sr-only'}>
        {done ? t(note[done]) : null}
      </p>
    </form>
  )
}

const ContactPage: React.FC = () => {
  const { t } = useLang()
  const { search } = useLocation()
  const facts: { label: T; value: React.ReactNode }[] = [
    { label: { zh: '聯絡人', en: 'Contact' }, value: <>{t(lab.pi)}<br /><span className="text-ios-label2">{t(lab.positions)}</span></> },
    { label: { zh: '單位', en: 'Affiliation' }, value: t(lab.affiliation) },
    {
      label: { zh: '校址', en: 'Address' },
      value: (
        <>
          {t(lab.address)}
          {lab.room ? <><br />{t(lab.room)}</> : null}
          <br />
          <a href={lab.mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 py-1 text-ios-blue hover:underline">
            <MapPin className="h-4 w-4" /> {t({ zh: '在 Google 地圖開啟', en: 'Open in Google Maps' })}
          </a>
          <br />
          <span className="text-ios-label2">{t({ zh: '參觀請先來信約時間，我們會告知碰面地點。', en: 'Please email before visiting; we will tell you where to meet.' })}</span>
        </>
      ),
    },
  ]
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          title={t({ zh: '聯絡我們', en: 'Contact' })}
          subtitle={t({
            zh: '想做專題、報考研究所、找技術合作或一起做研究，都歡迎來信。',
            en: 'Projects, graduate study, industry or research collaboration — we are glad to hear from you.',
          })}
        />
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-12">
          <Reveal className="lg:order-2">
            <EmailForm key={search} />
          </Reveal>
          <Reveal delay={0.08}>
            <dl className="space-y-6">
              {facts.map((f) => (
                <div key={t(f.label)}>
                  <dt className="font-semibold text-ios-label">{t(f.label)}</dt>
                  <dd className="mt-1 text-ios-label">{f.value}</dd>
                </div>
              ))}
              <div>
                <dt className="font-semibold text-ios-label">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${LAB_EMAIL}`} className="inline-block break-all py-1 text-ios-blue hover:underline">{LAB_EMAIL}</a>
                  <div className="mt-2">
                    <CopyEmailButton className="bg-ios-fill text-ios-label" />
                  </div>
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>
    </div>
  )
}

export default ContactPage
