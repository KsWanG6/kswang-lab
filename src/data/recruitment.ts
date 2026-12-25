/**
 * Recruitment data for the Join Us page — edit this file each term.
 *
 * Text is bilingual: { zh: '中文', en: 'English' }. A plain string is shown in both languages.
 * Any field left as `null` is simply not shown on the page, so the page never displays a
 * placeholder. Fill a field in and it appears in the right place.
 */
import type { T } from '../lib/i18n'
import imgCof from '../assets/illustrations/cof-photoelectrode-3d.jpg'
import imgBiochip from '../assets/illustrations/ec-sers-biochip.jpg'
import img2D from '../assets/illustrations/2d-nanohybrids.jpg'
import imgDendrimer from '../assets/illustrations/dendrimer.jpg'
import imgNanoarray from '../assets/illustrations/nanoarray.jpg'
import imgElectrolyte from '../assets/illustrations/cof-electrolyte-3d.jpg'

/* ------------------------------------------------------------------ */
/* 1. Current recruiting status                                        */
/* ------------------------------------------------------------------ */

/** open = 開放申請 · inquire = 歡迎先洽詢 · paused = 本期暫停 */
export type RecruitState = 'open' | 'inquire' | 'paused'

export interface TrackStatus {
  /** Short label shown on the status card */
  label: T
  state: RecruitState
  /** Expected start, e.g. { zh: '2027 年 2 月（下學期）', en: 'February 2027 (spring term)' } */
  start: T | null
  /** One extra line, e.g. { zh: '本期名額 2 名', en: '2 openings this term' } */
  note: T | null
}

export interface GradTrackStatus extends TrackStatus {
  /** How students enter the program (formal admission, not contacting the advisor) */
  admission: T
  /** What research experience is expected */
  expectation: T
  /** Department admission page, e.g. 'https://...' */
  admissionUrl: string | null
}

export const recruitment = {
  /** Shown as 「更新於 …」 — change it whenever you edit this file */
  updated: '2026-12-25',

  /**
   * Who formally advises graduate students, e.g.
   * { zh: '碩博士生由○○○教授擔任正式指導教授，王冠勛博士共同指導。', en: 'Prof. ○○○ is the formal advisor; Dr. Wang co-advises.' }
   */
  advisor: null as T | null,

  /** Who looks after new members in their first weeks, e.g. { zh: '前四週由王冠勛博士與一位學長姐帶領。', en: '…' } */
  mentor: null as T | null,

  undergrad: {
    label: { zh: '大學部專題', en: 'Undergraduate projects' },
    state: 'inquire',
    start: null,
    note: null,
    /** e.g. { zh: '每週約 2–3 個半天，可配合課表', en: 'About 2–3 half-days a week, around your classes' } */
    weeklyTime: null as T | null,
    /** e.g. { zh: '可修本系專題課程（3 學分）', en: 'Counts as the department project course (3 credits)' } */
    credit: null as T | null,
  } satisfies TrackStatus & { weeklyTime: T | null; credit: T | null },

  master: {
    label: { zh: '碩士班', en: 'Master’s' },
    state: 'inquire',
    start: null,
    note: null,
    admission: {
      zh: '經系所正式招生管道（甄試或一般考試）錄取後加入；報考前歡迎先來信討論研究方向。',
      en: 'Join after admission through the department’s formal routes (recommendation-based or entrance exam). You are welcome to email about research directions before applying.',
    },
    expectation: {
      zh: '不要求已有研究經驗；做過專題、修過電化學或儀器分析者會更快上手。',
      en: 'No prior research experience required; a project, electrochemistry or instrumental analysis course helps you start faster.',
    },
    admissionUrl: null,
  } satisfies GradTrackStatus,

  phd: {
    label: { zh: '博士班', en: 'PhD' },
    state: 'inquire',
    start: null,
    note: null,
    admission: {
      zh: '經系所博士班招生管道錄取後加入；申請前請先來信面談研究題目。',
      en: 'Join after admission to the department’s PhD program. Please email to discuss a research topic before applying.',
    },
    expectation: {
      zh: '具碩士階段研究經驗，能獨立規劃實驗與撰寫論文；可附一頁研究構想（非必要）。',
      en: 'Master’s-level research experience and the ability to plan experiments and write papers independently. A one-page research idea is welcome but optional.',
    },
    admissionUrl: null,
    /** Confirmed projects or funding, e.g. { zh: '國科會計畫「…」支持博士生全職研究', en: 'NSTC project “…” funds a full-time PhD student' } */
    funding: null as T | null,
  } satisfies GradTrackStatus & { funding: T | null },
}

export const STATE_LABEL: Record<RecruitState, T> = {
  open: { zh: '開放申請', en: 'Open' },
  inquire: { zh: '歡迎先洽詢', en: 'Inquiries welcome' },
  paused: { zh: '本期暫停', en: 'Paused this term' },
}

/* ------------------------------------------------------------------ */
/* 2. Project topics                                                   */
/* ------------------------------------------------------------------ */

export type Audience = 'undergrad' | 'master' | 'phd'

export const AUDIENCE_LABEL: Record<Audience, T> = {
  undergrad: { zh: '大學部', en: 'Undergrad' },
  master: { zh: '碩士', en: 'Master’s' },
  phd: { zh: '博士', en: 'PhD' },
}

export interface Topic {
  id: string
  title: T
  /** One sentence without technical terms, for a first-year student: what is made and what it is good for */
  plain: T
  /** 'open' = 本期開放（新研究方向）· 'example' = 延伸自已發表研究的題目 */
  status: 'open' | 'example'
  audience: Audience[]
  /** The research question in one sentence */
  question: T
  /** What the student will actually do */
  tasks: T
  /** Techniques the student will learn */
  skills: T[]
  image: string
  /** A paper Dr. Wang co-authored: the topic's own result, or closest related work for a new direction */
  paper?: { label: string; doi: string; related?: boolean }
  /** Which future research thrust this belongs to (links to the Research page) */
  thrust?: T
}

export const topics: Topic[] = [
  // —— 本期開放：未來研究方向 ——
  {
    id: 'mxene-green',
    title: { zh: 'MXene 電化學蝕刻製備與電極修飾', en: 'Electrochemical etching of MXene and electrode modification' },
    plain: {
      zh: '把層狀材料剝成極薄的導電薄片，塗在電極上做成感測器；過程不直接使用危險的氫氟酸。',
      en: 'Peel a layered material into ultrathin conductive sheets and coat them onto electrodes for sensors, without using hazardous hydrofluoric acid directly.',
    },
    status: 'open',
    audience: ['undergrad', 'master'],
    question: {
      zh: '不直接使用氫氟酸，能否以電化學蝕刻穩定製備高品質的 Ti₃C₂Tₓ MXene 奈米片？',
      en: 'Can high-quality Ti₃C₂Tₓ MXene nanosheets be made reliably by electrochemical etching, without direct use of hydrofluoric acid?',
    },
    tasks: {
      zh: '在 NaBF₄／HCl 中以脈衝電化學蝕刻 Ti₃AlC₂，剝層、離心後用 XRD、SEM 確認結構，再滴鑄成電極，量測導電度與電化學行為。',
      en: 'Etch Ti₃AlC₂ by pulsed electrolysis in NaBF₄/HCl, delaminate and centrifuge it, check the structure by XRD and SEM, then drop-cast electrodes and measure their conductivity and electrochemistry.',
    },
    skills: [
      { zh: 'MXene 合成', en: 'MXene synthesis' },
      'XRD / SEM',
      { zh: '電極修飾', en: 'Electrode modification' },
      { zh: '電化學阻抗頻譜（EIS）', en: 'Impedance spectroscopy (EIS)' },
    ],
    image: img2D,
    thrust: { zh: '主軸一 · MXene@MIP 電化學感測', en: 'Thrust 1 · MXene@MIP electrochemical sensing' },
  },
  {
    id: 'mip-uremic',
    title: { zh: '分子拓印電極檢測蛋白質結合型尿毒素', en: 'Molecularly imprinted electrodes for protein-bound uremic toxins' },
    plain: {
      zh: '在電極上做出只和特定分子吻合的微小凹洞，用來找出腎臟功能不佳時血液中累積的毒素。',
      en: 'Give an electrode tiny cavities shaped to fit one kind of molecule, so it can find toxins that build up in the blood when the kidneys are not working well.',
    },
    status: 'open',
    audience: ['undergrad', 'master'],
    question: {
      zh: '電聚合分子拓印薄膜能否在血清干擾下，選擇性辨識硫酸對甲酚（p-cresyl sulfate）與硫酸吲哚酚（indoxyl sulfate）？',
      en: 'Can electropolymerized imprinted films selectively recognize p-cresyl sulfate and indoxyl sulfate in the presence of serum interferents?',
    },
    tasks: {
      zh: '以吡咯或鄰苯二胺電聚合拓印薄膜，和非拓印對照組比較拓印因子，再以 DPV／EIS 建立檢量線，測試干擾物與回收率。',
      en: 'Electropolymerize imprinted films from pyrrole or o-phenylenediamine, compare them with non-imprinted controls (imprinting factor), then build DPV/EIS calibration curves and test interference and recovery.',
    },
    skills: [
      { zh: '分子拓印', en: 'Molecular imprinting' },
      'DPV / EIS',
      { zh: '選擇性分析', en: 'Selectivity tests' },
      { zh: '回收率驗證', en: 'Recovery validation' },
    ],
    image: imgBiochip,
    paper: {
      label: 'Hybrid MOF–Au EC-SERS detection of uremic toxins · J. Ind. Eng. Chem.',
      doi: '10.1016/j.jiec.2025.08.043',
      related: true,
    },
    thrust: { zh: '主軸一 · MXene@MIP 電化學感測', en: 'Thrust 1 · MXene@MIP electrochemical sensing' },
  },
  {
    id: 'cof-pec',
    title: { zh: 'COF 可見光光電化學腫瘤標記晶片', en: 'COF visible-light photoelectrochemical chip for tumor markers' },
    plain: {
      zh: '做出照到可見光就會產生電流的晶片，用電流的變化偵測極微量、與癌症有關的蛋白質。',
      en: 'Build a chip that produces a current under visible light, and use changes in that current to detect tiny amounts of cancer-related proteins.',
    },
    status: 'open',
    audience: ['master', 'phd'],
    question: {
      zh: '全有機的 COF 光電極能否在可見光下，達到 pg/mL 等級的腫瘤標記偵測？',
      en: 'Can all-organic COF photoelectrodes detect tumor markers at pg/mL levels under visible light?',
    },
    tasks: {
      zh: '合成 TpPa-1 COF 並製成 ITO 薄膜，量測光電流與 IPCE，並進行 Mott–Schottky 分析，再以多巴胺自聚合建立超薄分子拓印辨識層，測試 CEA、PSA 等腫瘤標記。',
      en: 'Synthesize TpPa-1 COF films on ITO, measure photocurrent, IPCE and Mott–Schottky behavior, then grow an ultrathin polydopamine imprinted layer and test markers such as CEA and PSA.',
    },
    skills: [
      { zh: 'COF 合成', en: 'COF synthesis' },
      { zh: '光電化學', en: 'Photoelectrochemistry' },
      'UV-Vis / IPCE',
      { zh: '薄膜製程', en: 'Thin-film processing' },
    ],
    image: imgCof,
    paper: {
      label: 'Flexible electrochemical + Raman biochip for SARS-CoV-2 S1 · Biosens. Bioelectron.',
      doi: '10.1016/j.bios.2024.116021',
      related: true,
    },
    thrust: { zh: '主軸二 · COF-MIP 光電化學陣列晶片', en: 'Thrust 2 · COF-MIP photoelectrochemical array chip' },
  },
  {
    id: 'cof-electrolyte',
    title: { zh: 'COF 複合固態電解質與固態鋰電池', en: 'COF composite solid electrolytes for solid-state lithium batteries' },
    plain: {
      zh: '做出能讓鋰離子通過的固態薄膜，取代鋰電池裡易燃的液體，目標是更安全的電池。',
      en: 'Make a solid film that lithium ions can pass through, to replace the flammable liquid in lithium batteries and work toward safer ones.',
    },
    status: 'open',
    audience: ['master', 'phd'],
    question: {
      zh: '磺酸化 COF 能否讓固態高分子電解質的室溫離子導電度達到 10⁻⁴ S·cm⁻¹ 以上？',
      en: 'Can sulfonated COFs lift the room-temperature ionic conductivity of solid polymer electrolytes above 10⁻⁴ S·cm⁻¹?',
    },
    tasks: {
      zh: '合成磺酸化 COF，與 PVDF-HFP 以溶液澆鑄法製成自支撐薄膜；量測離子導電度（EIS）、鋰離子遷移數（計時電流法搭配 EIS）與電化學穩定窗口（LSV），並在手套箱組裝對稱電池測試循環穩定性。',
      en: 'Synthesize sulfonated COFs, solution-cast free-standing films with PVDF-HFP, measure ionic conductivity (EIS), the Li⁺ transference number (chronoamperometry with EIS) and the electrochemical stability window (LSV), and assemble symmetric cells in a glovebox for cycling tests.',
    },
    skills: [
      { zh: 'COF 合成', en: 'COF synthesis' },
      { zh: '固態電解質', en: 'Solid electrolytes' },
      { zh: '手套箱電池組裝', en: 'Glovebox cell assembly' },
      'EIS',
    ],
    image: imgElectrolyte,
    paper: {
      label: 'Asphaltene-derived carbon for lithium-ion capacitors · J. Energy Storage',
      doi: '10.1016/j.est.2025.116325',
      related: true,
    },
    thrust: { zh: '主軸三 · COF 固態電解質', en: 'Thrust 3 · COF-based solid electrolytes' },
  },

  // —— 延伸自已發表研究的題目 ——
  {
    id: 'au-island',
    title: { zh: '金奈米島 SERS 基板', en: 'Au nano-island SERS substrates' },
    plain: {
      zh: '在基板上長出奈米大小的金顆粒，放大分子微弱的光訊號，並讓每個位置的訊號都一樣穩定。',
      en: 'Grow nanometer-sized gold particles on a surface to amplify the faint light signal of molecules, and make every spot equally reliable.',
    },
    status: 'example',
    audience: ['undergrad'],
    question: {
      zh: '金奈米島的製程條件如何影響拉曼訊號的均勻性？',
      en: 'How do fabrication conditions of Au nano-islands affect the uniformity of the Raman signal?',
    },
    tasks: {
      zh: '比較不同蒸鍍條件下的基板，量測多個位置的拉曼訊號，整理峰強度與相對標準差（RSD）。',
      en: 'Compare substrates made under different evaporation conditions, measure Raman spectra at many spots, and report peak intensity and relative standard deviation (RSD).',
    },
    skills: [
      { zh: '熱蒸鍍', en: 'Thermal evaporation' },
      { zh: '拉曼光譜', en: 'Raman spectroscopy' },
      'SEM',
      { zh: '再現性分析', en: 'Reproducibility analysis' },
    ],
    image: imgNanoarray,
    paper: { label: 'Reproducible SERS substrates by Au nano-island arrays · Spectrochim. Acta A', doi: '10.1016/j.saa.2023.123190' },
  },
  {
    id: 'lig-chip',
    title: { zh: '雷射誘導石墨烯電化學–SERS 晶片', en: 'Laser-scribed graphene EC-SERS chips' },
    plain: {
      zh: '用雷射直接寫出碳電極、再鍍上金，做成能用電和光兩種訊號檢測腎病相關毒素的晶片。',
      en: 'Write carbon electrodes with a laser and add gold, to make a chip that detects kidney-disease toxins with both electrical and light signals.',
    },
    status: 'example',
    audience: ['undergrad', 'master'],
    question: {
      zh: '雷射寫出的 3D 石墨烯電極，能否同時提供電化學與 SERS 兩種訊號來檢測尿毒素？',
      en: 'Can laser-scribed 3D graphene electrodes give both electrochemical and SERS signals for uremic toxin detection?',
    },
    tasks: {
      zh: '調整雷射參數寫出石墨烯電極，電沉積金奈米島，再以 CV 與拉曼光譜量測尿毒素。',
      en: 'Tune laser parameters to scribe graphene electrodes, electrodeposit Au nano-islands, then measure uremic toxins by CV and Raman spectroscopy.',
    },
    skills: [
      { zh: '雷射加工', en: 'Laser processing' },
      { zh: '電化學沉積', en: 'Electrodeposition' },
      'CV',
      { zh: '拉曼光譜', en: 'Raman spectroscopy' },
    ],
    image: imgBiochip,
    paper: { label: 'Au nano-island on laser-scribed graphene EC-SERS biochips · J. Taiwan Inst. Chem. Eng.', doi: '10.1016/j.jtice.2024.105657' },
  },
  {
    id: 'biomimetic',
    title: { zh: '仿生可撓性 SERS 基板', en: 'Biomimetic flexible SERS substrates' },
    plain: {
      zh: '複製甲蟲翅膀的表面紋路，做成可彎折、不沾水的薄片，用來檢測水中的汙染物。',
      en: 'Copy the surface texture of beetle wings onto a bendable, water-repelling sheet that detects pollutants in water.',
    },
    status: 'example',
    audience: ['undergrad'],
    question: {
      zh: '能否把甲蟲翅膀的天然微結構複製成可彎折、超疏水的 SERS 基板？',
      en: 'Can the natural microstructure of beetle wings be replicated into a bendable, superhydrophobic SERS substrate?',
    },
    tasks: {
      zh: '以 PDMS 翻模複製微結構、鍍上金屬，進行彎折與接觸角測試，並檢測水中汙染物。',
      en: 'Replicate the microstructure in PDMS, coat it with metal, run bending and contact-angle tests, and detect pollutants in water.',
    },
    skills: [
      { zh: '軟微影', en: 'Soft lithography' },
      { zh: 'PDMS 翻模', en: 'PDMS replication' },
      { zh: '接觸角', en: 'Contact angle' },
      { zh: '環境檢測', en: 'Environmental testing' },
    ],
    image: imgNanoarray,
    paper: { label: 'Flexible PDMS SERS substrates replicated from beetle wings · Polymers', doi: '10.3390/polym15010191' },
  },
  {
    id: 'nanocapsule',
    title: { zh: '溫度應答型 SERS 奈米膠囊', en: 'Thermo-responsive SERS nanocapsules' },
    plain: {
      zh: '做出包著金屬顆粒的微小膠囊，用溫度調整它檢測生物分子時的訊號強弱。',
      en: 'Make tiny capsules that hold metal particles, and use temperature to turn their signal up or down when detecting biomolecules.',
    },
    status: 'example',
    audience: ['undergrad', 'master'],
    question: {
      zh: '能否用溫度當開關，控制奈米膠囊的 SERS 訊號？',
      en: 'Can temperature act as a switch for the SERS signal of nanocapsules?',
    },
    tasks: {
      zh: '合成樹枝狀高分子或 Pluronic 奈米膠囊包覆金屬奈米粒子，進行變溫拉曼量測與粒徑分析。',
      en: 'Synthesize dendritic-polymer or Pluronic nanocapsules around metal nanoparticles, then run variable-temperature Raman and particle-size measurements.',
    },
    skills: [
      { zh: '高分子合成', en: 'Polymer synthesis' },
      { zh: '自組裝', en: 'Self-assembly' },
      'DLS',
      { zh: '變溫拉曼', en: 'Variable-temperature Raman' },
    ],
    image: imgDendrimer,
    paper: { label: 'Thermoresponsive linear-dendritic SERS nanocapsules · ACS Appl. Polym. Mater.', doi: '10.1021/acsapm.1c01226' },
  },
]

/* ------------------------------------------------------------------ */
/* 3. First four weeks                                                 */
/* ------------------------------------------------------------------ */

export const firstWeeks: { title: T; text: T }[] = [
  {
    title: { zh: '第 1 週｜安全訓練與讀文獻', en: 'Week 1 · Safety training and reading' },
    text: {
      zh: '完成實驗室安全與化學品操作訓練，讀 2–3 篇與題目相關的論文。',
      en: 'Complete lab-safety and chemical-handling training, and read 2–3 papers related to your topic.',
    },
  },
  {
    title: { zh: '第 2 週｜跟做製備與量測', en: 'Week 2 · Shadow fabrication and measurement' },
    text: {
      zh: '跟著帶領者完成一次基板或電極的製備，以及拉曼或電化學量測。',
      en: 'Make a substrate or electrode with your mentor, and run a Raman or electrochemical measurement.',
    },
  },
  {
    title: { zh: '第 3 週｜整理數據', en: 'Week 3 · Working with data' },
    text: {
      zh: '練習把光譜或電化學數據整理成圖表，學會判讀峰位、訊號強度與誤差。',
      en: 'Turn spectra or electrochemical data into figures, and learn to read peak positions, intensities and error.',
    },
  },
  {
    title: { zh: '第 4 週｜組會短報告', en: 'Week 4 · Short group-meeting talk' },
    text: {
      zh: '用 5–10 分鐘報告讀到的文獻與第一批數據，和大家討論下一步。',
      en: 'Give a 5–10 minute talk on what you read and your first data, and discuss next steps with the group.',
    },
  },
]
