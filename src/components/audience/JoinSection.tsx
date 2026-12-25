/**
 * JoinSection
 * Recruiting page for prospective students, with two tracks:
 * - undergrad: 大學部專題生  (/join/undergrad)
 * - graduate: 碩士 / 博士班研究生  (/join/graduate)
 * Order follows the applicant's path.
 * Undergraduates: status → who it suits → how to join → open topics → first weeks → published topics → FAQ → apply.
 * Graduates: status → two steps → open topics → why us → first weeks → FAQ → apply.
 * Everything that changes per term lives in data/recruitment.ts. All text is bilingual.
 */
import React from 'react'
import { Layers, Trophy, Users } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Reveal } from '../motion/primitives'
import { AudiencePage, Block, Faq, FeatureCard, Steps } from './shared'
import { ApplyPanel, PublishedTopic, RecruitStatus, TopicCard, TwoSteps } from './JoinParts'
import { firstWeeks, recruitment, topics } from '../../data/recruitment'
import { stats } from '../../data/stats'
import type { JoinTrack } from '../../lib/sections'
import { T, useLang } from '../../lib/i18n'

interface JoinSectionProps {
  /** Which track to show */
  track: JoinTrack
  /** Switch track (updates the URL) */
  onTrackChange: (track: JoinTrack) => void
}

const openFor = (aud: 'undergrad' | 'grad') =>
  topics.filter(
    (t) =>
      t.status === 'open' &&
      (aud === 'undergrad' ? t.audience.includes('undergrad') : !t.audience.every((a) => a === 'undergrad')),
  )
const published = topics.filter((t) => t.status === 'example')

const TopicGrid: React.FC<{ list: typeof topics; kind: 'undergrad' | 'graduate' }> = ({ list, kind }) => (
  <div className="grid gap-6 md:grid-cols-2">
    {list.map((t, i) => (
      <TopicCard key={t.id} topic={t} kind={kind} i={i} />
    ))}
  </div>
)

const FirstWeeks: React.FC = () => (
  <Block
    title={{ zh: '加入後的前四週', en: 'Your first four weeks' }}
    note={
      recruitment.mentor ?? {
        zh: '入門期有固定安排，由指導老師親自或指定的帶領者一對一帶領。',
        en: 'The first weeks follow a set plan, with one-to-one guidance from the advisor or an assigned mentor.',
      }
    }
  >
    <Steps steps={firstWeeks} />
  </Block>
)

/** Questions every applicant asks */
const commonFaq: { q: T; a: T }[] = [
  {
    q: { zh: '面談會談什麼？', en: 'What happens at the interview?' },
    a: {
      zh: '聊你的興趣與修課背景、想做的題目、可投入的時間，以及你對研究生活的期待。不會考試。',
      en: 'We talk about your interests and coursework, the topic you would like, the time you can commit and what you expect from research. There is no exam.',
    },
  },
  {
    q: { zh: '可以先參觀實驗室嗎？', en: 'Can I visit the lab first?' },
    a: {
      zh: '歡迎來信約時間參觀。實驗室正在組建第一批成員，之後有成員加入，也可以安排和他們聊聊研究日常。',
      en: 'Yes, email to arrange a visit. The lab is still forming its first team; once members have joined, we can also set up a chat with them about everyday lab life.',
    },
  },
]

const TrackSwitch: React.FC<JoinSectionProps> = ({ track, onTrackChange }) => {
  const { t } = useLang()
  const tabs: [JoinTrack, T][] = [
    ['undergrad', { zh: '大學部專題生', en: 'Undergraduates' }],
    ['graduate', { zh: '碩士／博士班', en: 'Master’s / PhD' }],
  ]
  return (
    <div
      role="tablist"
      aria-label={t({ zh: '選擇身分', en: 'Choose your track' })}
      className="inline-flex rounded-full bg-ios-fill p-1.5 ring-1 ring-inset ring-ios-sep"
    >
      {tabs.map(([id, label]) => {
        const active = track === id
        return (
          <button
            key={id}
            role="tab"
            aria-selected={active}
            onClick={() => onTrackChange(id)}
            className={`relative whitespace-nowrap rounded-full px-3 py-2.5 text-[15px] font-semibold transition-colors min-[360px]:px-4 min-[360px]:text-[16px] sm:px-6 sm:text-[17px] ${
              active ? 'text-white' : 'text-ios-label2 hover:text-ios-label'
            }`}
          >
            {active ? (
              <motion.span
                layoutId="join-track-thumb"
                className="absolute inset-0 rounded-full bg-ios-blue text-white"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            ) : null}
            <span className="relative">{t(label)}</span>
          </button>
        )
      })}
    </div>
  )
}

const Undergrad: React.FC = () => {
  const u = recruitment.undergrad
  return (
    <>
      <RecruitStatus kind="undergrad" />

      <Block title={{ zh: '適合誰', en: 'Who it suits' }}>
        <ForWhom />
      </Block>

      <Block title={{ zh: '加入流程', en: 'How to join' }}>
        <Steps
          steps={[
            {
              title: { zh: '寄信聯繫', en: 'Email us' },
              text: {
                zh: '用本頁最後的信件範本，說明你的系級、感興趣的題目與可開始時間。',
                en: 'Use the email template at the end of this page to share your department and year, the topic you like and when you can start.',
              },
            },
            {
              title: { zh: '面談與參觀', en: 'Chat and visit' },
              text: {
                zh: '來實驗室聊聊，了解題目內容與每週的運作方式。',
                en: 'Come to the lab to talk about the topic and how a typical week works.',
              },
            },
            {
              title: { zh: '安全訓練', en: 'Safety training' },
              text: {
                zh: '完成實驗室安全與化學品操作訓練後才開始進實驗室。',
                en: 'Complete lab-safety and chemical-handling training before starting lab work.',
              },
            },
            {
              title: { zh: '開始專題', en: 'Start your project' },
              text: {
                zh: '依前四週安排入門，再逐步獨立完成一個小題目。',
                en: 'Follow the four-week plan, then work toward completing a small project on your own.',
              },
            },
          ]}
        />
      </Block>

      <section id="join-topics" className="scroll-mt-28">
        <Block
          title={{ zh: '本期開放題目', en: 'Open topics' }}
          note={{
            zh: '延伸自實驗室的未來研究方向，實際題目會依你的興趣與進度調整。',
            en: 'Drawn from the lab’s future research directions; the exact topic is adjusted to your interests and pace.',
          }}
        >
          <TopicGrid list={openFor('undergrad')} kind="undergrad" />
        </Block>
      </section>

      <FirstWeeks />

      <Block
        title={{ zh: '延伸自已發表研究的題目', en: 'Topics built on published work' }}
        note={{
          zh: '這些題目以王冠勛博士參與發表的論文為基礎，可作為入門練習，或延伸成新的題目。',
          en: 'Based on papers Dr. Wang co-authored, these can serve as starter exercises or grow into new projects.',
        }}
      >
        <div className="space-y-4">
          {published.map((tp) => (
            <PublishedTopic key={tp.id} topic={tp} kind="undergrad" />
          ))}
        </div>
      </Block>

      <Block title={{ zh: '常見問題', en: 'FAQ' }}>
        <Faq
          items={[
            {
              q: { zh: '大一、大二可以加入嗎？', en: 'Can first- or second-year students join?' },
              a: {
                zh: '可以。實際投入方式在面談時依你的課業狀況一起規劃。',
                en: 'Yes. We plan your involvement around your coursework at the interview.',
              },
            },
            {
              q: { zh: '每週大約要到實驗室幾次？', en: 'How often would I be in the lab each week?' },
              a: u.weeklyTime ?? {
                zh: '依你的課表與專題學分而定，面談時一起排出一個能穩定維持的時程。',
                en: 'It depends on your timetable and project credit; we set a schedule you can keep at the interview.',
              },
            },
            {
              q: { zh: '可以修專題學分嗎？', en: 'Can I earn project credit?' },
              a: u.credit ?? {
                zh: '依你所屬系所的專題課程規定，面談時一起確認。',
                en: 'That follows your department’s project-course rules; we confirm it together at the interview.',
              },
            },
            {
              q: { zh: '第一個月會由誰帶？', en: 'Who guides me in the first month?' },
              a: recruitment.mentor ?? {
                zh: '由指導老師親自或指定的帶領者帶領，照「加入後的前四週」逐步上手。',
                en: 'The advisor or an assigned mentor, following the plan in “Your first four weeks”.',
              },
            },
            {
              q: { zh: '專題經驗對推甄研究所有幫助嗎？', en: 'Does a project help with graduate-school applications?' },
              a: {
                zh: '專題的實驗數據與報告可以放進推甄的書面資料，面試時也有具體內容可談。',
                en: 'Your data and report can go into your application, and give you concrete work to discuss at interviews.',
              },
            },
            ...commonFaq,
          ]}
        />
      </Block>

      <ApplyPanel
        kind="undergrad"
        title={{ zh: '對專題有興趣？', en: 'Interested in a project?' }}
        text={{
          zh: '信件範本已幫你列好要寫的項目：系級、感興趣的題目、可開始時間與附件。填好寄出，我們會盡快回覆並安排見面。',
          en: 'The email template lists what to include: your department and year, the topic you like, when you can start and attachments. Send it and we will reply and arrange a meeting.',
        }}
      />
    </>
  )
}

/** The three things students ask before anything else */
const suits: { label: T; text: T }[] = [
  {
    label: { zh: '科系', en: 'Fields' },
    text: {
      zh: '化學、化工、材料、生醫工程、物理等相關科系都歡迎。',
      en: 'Chemistry, chemical engineering, materials, biomedical engineering, physics and related fields are all welcome.',
    },
  },
  {
    label: { zh: '經驗', en: 'Experience' },
    text: {
      zh: '沒有實驗經驗沒關係，大一、大二也可以加入。',
      en: 'No lab experience is needed, and first- and second-year students can join.',
    },
  },
  {
    label: { zh: '態度', en: 'Attitude' },
    text: {
      zh: '我們更在意你對問題的好奇心，以及願意穩定投入時間。',
      en: 'We care more about your curiosity and your willingness to commit time steadily.',
    },
  },
]

const ForWhom: React.FC = () => {
  const { t } = useLang()
  return (
    <Reveal>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 rounded-card bg-ios-card p-5 md:grid-cols-3 md:gap-8 md:p-6">
        {suits.map((s) => (
          <div key={t(s.label)} className="contents md:block">
            <dt className="font-semibold text-ios-label">{t(s.label)}</dt>
            <dd className="text-ios-label2 md:mt-1">{t(s.text)}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  )
}

const Graduate: React.FC = () => {
  const phd = recruitment.phd
  return (
    <>
      <RecruitStatus kind="graduate" />

      <Block
        title={{ zh: '申請分兩步', en: 'Applying takes two steps' }}
        note={{
          zh: '聯繫指導老師與正式報考是兩件事，兩步都完成才算加入。',
          en: 'Contacting the advisor and formal admission are separate; you join once both are done.',
        }}
      >
        <TwoSteps />
      </Block>

      <section id="join-topics" className="scroll-mt-28">
        <Block
          title={{ zh: '本期開放題目', en: 'Open topics' }}
          note={{
            zh: '來自研究頁的三個未來研究主軸，入學後依興趣與計畫確定題目。',
            en: 'From the three future research thrusts on the Research page; your topic is fixed after admission based on your interests and projects.',
          }}
        >
          <TopicGrid list={openFor('grad')} kind="graduate" />
        </Block>
      </section>

      <Block title={{ zh: '為什麼選擇我們', en: 'Why join us' }}>
        <div className="grid gap-6 md:grid-cols-3">
          <FeatureCard
            icon={Trophy}
            i={0}
            title={{ zh: '王冠勛博士的研究資歷', en: 'Dr. Wang’s research record' }}
            text={{
              zh: `${stats.firstYear}–${stats.lastYear} 年參與發表 ${stats.papers} 篇 SCI 論文（h-index ${stats.hIndex}），其中 ${stats.covers} 篇獲選期刊封面，並參與發明 ${stats.patents} 項中華民國專利。`,
              en: `Co-author of ${stats.papers} SCI papers from ${stats.firstYear}–${stats.lastYear} (h-index ${stats.hIndex}), ${stats.covers} of them on journal covers, and co-inventor on ${stats.patents} Taiwan patents.`,
            }}
          />
          <FeatureCard
            icon={Layers}
            i={1}
            title={{ zh: '跨領域訓練', en: 'Cross-disciplinary training' }}
            text={{
              zh: '同時接觸高分子合成、奈米材料、光譜量測與電化學，培養材料與生醫感測兩端的能力。',
              en: 'Polymer synthesis, nanomaterials, spectroscopy and electrochemistry — skills on both the materials and the biosensing side.',
            }}
          />
          <FeatureCard
            icon={Users}
            i={2}
            title={{ zh: '合作研究網絡', en: 'Collaboration network' }}
            text={{
              zh: '王冠勛博士與多個研究團隊共同發表論文，題目涵蓋臨床檢測、環境監測與材料產業應用。',
              en: 'Dr. Wang publishes with several research groups, on topics spanning clinical testing, environmental monitoring and industrial materials.',
            }}
          />
        </div>
      </Block>

      <FirstWeeks />

      <Block title={{ zh: '常見問題', en: 'FAQ' }}>
        <Faq
          items={[
            ...(recruitment.advisor
              ? [{ q: { zh: '誰是正式指導教授？', en: 'Who is the formal advisor?' }, a: recruitment.advisor }]
              : []),
            {
              q: { zh: '【碩士】可以在報考前先聯絡老師嗎？', en: '[Master’s] Can I contact you before applying?' },
              a: {
                zh: '可以，也很鼓勵。先聊過研究方向，能幫你判斷題目是否適合；正式錄取仍以系所招生結果為準。',
                en: 'Yes, and we encourage it. Talking first helps you judge whether a topic fits; admission still depends on the department’s formal process.',
              },
            },
            {
              q: { zh: '【碩士】入學後怎麼選題？', en: '[Master’s] How is the topic chosen?' },
              a: {
                zh: '從本期開放題目出發，依你的興趣與實驗室計畫討論，目標是在入學第一學期內確定。',
                en: 'We start from the open topics and match your interests with the lab’s projects, aiming to settle it in the first semester.',
              },
            },
            {
              q: { zh: '【碩士】跨系背景需要先補哪些能力？', en: '[Master’s] I come from another field — what should I prepare?' },
              a: {
                zh: '基礎化學與儀器分析的概念最有幫助；電化學可以從入門教科書與實驗室推薦的文獻開始，入學後也會安排基礎訓練。',
                en: 'Basic chemistry and instrumental analysis help most. Electrochemistry can start from an introductory textbook and papers we recommend; basic training is provided after you join.',
              },
            },
            {
              q: { zh: '【碩士】畢業前有機會發表論文嗎？', en: '[Master’s] Will I publish before graduating?' },
              a: {
                zh: '是否發表取決於研究成果與投入程度，面談時可以一起討論目標。',
                en: 'That depends on your results and commitment; we can discuss goals at the interview.',
              },
            },
            {
              q: { zh: '【博士】有哪些已確認的研究計畫或經費？', en: '[PhD] Which projects or funding are confirmed?' },
              a: phd.funding ?? {
                zh: '研究方向與規劃請見研究頁的三個主軸；具體的計畫與經費支持會在面談時說明。',
                en: 'See the three thrusts on the Research page for the plan; specific projects and funding are explained at the interview.',
              },
            },
            {
              q: { zh: '【博士】申請前需要準備研究構想嗎？', en: '[PhD] Do I need a research proposal?' },
              a: {
                zh: '不是必要條件；若能附一頁構想，面談時可以更具體地討論。',
                en: 'Not required. A one-page idea makes the interview discussion more concrete.',
              },
            },
            ...commonFaq,
          ]}
        />
      </Block>

      <ApplyPanel
        kind="graduate"
        title={{ zh: '想一起做研究？', en: 'Want to do research with us?' }}
        text={{
          zh: '信件範本已列好申請身分、入學管道與時間、研究興趣與附件清單。報考前或錄取後都歡迎來信。',
          en: 'The email template lists the program, admission route and year, research interests and attachments. Email before applying or after admission.',
        }}
      />
    </>
  )
}

const JoinSection: React.FC<JoinSectionProps> = ({ track, onTrackChange }) => {
  const reduce = useReducedMotion()
  /** +1 when moving to the graduate track (content enters from the right), -1 going back */
  const dir = track === 'graduate' ? 1 : -1
  return (
    <AudiencePage
      title={
        track === 'undergrad'
          ? { zh: '大學部專題生招募', en: 'Undergraduate research projects' }
          : { zh: '碩士／博士班研究生招募', en: 'Master’s and PhD students' }
      }
      lead={
        track === 'undergrad'
          ? {
              zh: '從一個小題目開始，親手做出偵測生物分子或汙染物的感測材料。先看適合誰與加入流程，再看開放題目與前四週安排。',
              en: 'Start with a small topic and build sensing materials that detect biomolecules or pollutants. First see who it suits and how to join, then the open topics and your first four weeks.',
            }
          : {
              zh: '研究方向正從 SERS 與奈米混成材料，走向分子拓印、MXene／COF 電化學界面與固態電池。下面依序是申請步驟、開放題目、前四週安排與常見問題。',
              en: 'Our research is moving from SERS and nanohybrids toward molecular imprinting, MXene/COF electrochemical interfaces and solid-state batteries. Below: how to apply, open topics, your first four weeks and FAQ.',
            }
      }
    >
      <TrackSwitch track={track} onTrackChange={onTrackChange} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={track}
          className="space-y-11 md:space-y-14"
          initial={reduce ? false : { opacity: 0, x: dir * 48 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? undefined : { opacity: 0, x: dir * -48 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {track === 'undergrad' ? <Undergrad /> : <Graduate />}
        </motion.div>
      </AnimatePresence>
    </AudiencePage>
  )
}

export default JoinSection
