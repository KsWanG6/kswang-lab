/**
 * Industry collaboration data for the Industry page — edit this file as things change.
 *
 * Text is bilingual: { zh: '中文', en: 'English' }. A plain string is shown in both languages.
 * Any field left as `null` is simply not shown on the page, so the page never displays a
 * placeholder. Fill a field in and it appears in the right place.
 */
import type { T } from '../lib/i18n'
import imgHero from '../assets/illustrations/hero-sers-3d-card.jpg'
import imgBiochip from '../assets/illustrations/ec-sers-biochip.jpg'
import img2D from '../assets/illustrations/2d-nanohybrids.jpg'
import imgElectrolyte from '../assets/illustrations/cof-electrolyte-3d.jpg'
import imgDendrimer from '../assets/illustrations/dendrimer.jpg'
import imgNanoarray from '../assets/illustrations/nanoarray.jpg'
import imgNanoBio from '../assets/illustrations/nano-bio.jpg'
import imgSurface from '../assets/illustrations/surface-coatings.jpg'

/* ------------------------------------------------------------------ */
/* 1. Current status                                                   */
/* ------------------------------------------------------------------ */

/** open = 開放洽詢 · limited = 名額有限 · paused = 暫停受理 */
export type IndustryState = 'open' | 'limited' | 'paused'

export const industryStatus = {
  /** Shown as 「更新於 …」 — change it whenever you edit this file */
  updated: '2026-12-25',
  state: 'open' as IndustryState,
  /** e.g. { zh: '來信後 3 個工作天內回覆', en: 'Reply within 3 working days' } */
  responseTime: null as T | null,
  /** Who signs contracts, e.g. { zh: '正式合作由明志科技大學產學合作處簽約', en: 'Contracts are signed by MCUT’s industry-collaboration office' } */
  contractor: null as T | null,
  /** Open capacity this term, e.g. { zh: '本學期可再承接 1 件產學計畫', en: 'Room for one more project this term' } */
  capacity: null as T | null,
}

export const INDUSTRY_STATE_LABEL: Record<IndustryState, T> = {
  open: { zh: '開放洽詢', en: 'Open to inquiries' },
  limited: { zh: '名額有限', en: 'Limited capacity' },
  paused: { zh: '暫停受理', en: 'Paused' },
}

/* ------------------------------------------------------------------ */
/* 2. Technologies                                                     */
/* ------------------------------------------------------------------ */

export const INDUSTRIES = ['medical', 'environment', 'coatings', 'electronics', 'additive', 'energy'] as const
export type Industry = (typeof INDUSTRIES)[number]

export const INDUSTRY_LABEL: Record<Industry, T> = {
  medical: { zh: '醫療檢驗', en: 'Medical testing' },
  environment: { zh: '環境監測', en: 'Environment' },
  coatings: { zh: '塗料與表面處理', en: 'Coatings & surfaces' },
  electronics: { zh: '電子與屏蔽', en: 'Electronics & shielding' },
  additive: { zh: '積層製造', en: 'Additive manufacturing' },
  energy: { zh: '儲能材料', en: 'Energy storage' },
}

/** published = 已發表驗證 · patented = 已獲專利 · developing = 開發中（歡迎共同開發） */
export type Maturity = 'published' | 'patented' | 'developing'

export const MATURITY_LABEL: Record<Maturity, T> = {
  published: { zh: '已發表驗證', en: 'Published' },
  patented: { zh: '已獲專利', en: 'Patented' },
  developing: { zh: '開發中', en: 'In development' },
}

export interface Technology {
  id: string
  title: T
  maturity: Maturity
  industries: Industry[]
  /** The customer's problem, in their words */
  problem: T
  /** The approach in one short sentence */
  approach: T
  /** Technical detail that does not fit in the short sentence; shown when the card is opened */
  detail?: T
  /** What a company can get from a collaboration on this */
  offers: T[]
  image: string
  papers: { label: string; doi: string }[]
  /** Patent numbers from the CV */
  patents?: string[]
  /** Future research thrust (links to the Research page) */
  thrust?: T
}

const LICENSING: T = { zh: '專利技術授權洽談', en: 'Patent licensing' }

export const technologies: Technology[] = [
  {
    id: 'ec-sers-chip',
    title: { zh: '電化學與 SERS 雙模式快篩晶片', en: 'Dual-mode SERS / electrochemical rapid-test chip' },
    maturity: 'patented',
    industries: ['medical', 'environment'],
    problem: {
      zh: '需要比 ELISA、LC-MS 更快、更便宜的現場檢測，例如病毒蛋白或尿毒素等臨床指標。',
      en: 'You need on-site testing that is faster and cheaper than ELISA or LC-MS, for markers such as viral proteins or uremic toxins.',
    },
    approach: {
      zh: '在可撓性晶片上整合電化學電極與拉曼增強結構，同時讀取電訊號與光譜，互相驗證、降低誤判。',
      en: 'Electrodes and Raman-enhancing structures share one flexible chip, so electrical and spectral readouts cross-check each other and cut false results.',
    },
    offers: [
      { zh: '檢測方法可行性評估', en: 'Feasibility study for your assay' },
      { zh: '客製化晶片打樣', en: 'Custom chip prototypes' },
      LICENSING,
    ],
    image: imgBiochip,
    papers: [
      { label: 'SARS-CoV-2 S1 dual-mode biochip · Biosens. Bioelectron. 2024', doi: '10.1016/j.bios.2024.116021' },
      { label: 'MOF–Au EC-SERS for uremic toxins · J. Ind. Eng. Chem. 2025', doi: '10.1016/j.jiec.2025.08.043' },
    ],
    patents: ['TW I840219', 'TW I939135'],
  },
  {
    id: 'sers-substrate',
    title: { zh: '高再現性 SERS 檢測基板', en: 'High-reproducibility SERS substrates' },
    maturity: 'patented',
    industries: ['medical', 'environment'],
    problem: {
      zh: '市售拉曼增強基板價格高、批次間訊號不穩定，難以用在定量檢測。',
      en: 'Commercial SERS substrates are expensive and vary from batch to batch, which makes quantitative testing hard.',
    },
    approach: {
      zh: '以金銀奈米結構控制熱點分布，提升訊號強度與均勻性。',
      en: 'Au/Ag nanostructures control hot-spot distribution for stronger, more uniform signals.',
    },
    detail: {
      zh: '結構包括熱蒸鍍金銀奈米島、倒金字塔微陣列，以及用陽極氧化鋁複製的奈米柱。',
      en: 'Structures include thermally evaporated Au/Ag nano-islands, inverted-pyramid microarrays and AAO-replicated nanorods.',
    },
    offers: [
      { zh: '基板打樣與批次再現性測試', en: 'Prototypes and batch-reproducibility tests' },
      { zh: '針對目標分子的訊號評估', en: 'Signal evaluation for your target molecules' },
      LICENSING,
    ],
    image: imgNanoarray,
    papers: [
      { label: 'Ag nano-island negative pyramid arrays · Chem. Eng. J. 2025', doi: '10.1016/j.cej.2025.168060' },
      { label: 'Reproducible Au nano-island SERS substrates · Spectrochim. Acta A 2023', doi: '10.1016/j.saa.2023.123190' },
    ],
    patents: ['TW I939032'],
  },
  {
    id: 'magnetic-2d',
    title: { zh: '磁性二維奈米片磁分離檢測', en: 'Magnetic 2D nanoplatelets for magnetic-separation testing' },
    maturity: 'patented',
    industries: ['medical'],
    problem: {
      zh: '複雜檢體（如血液、尿液）中的目標物濃度低，直接檢測易受干擾。',
      en: 'Targets in complex samples such as blood or urine are dilute, and direct testing suffers from interference.',
    },
    approach: {
      zh: '以磁性金屬二維奈米片捕捉、濃縮目標物或細菌，再以 SERS 辨識，縮短前處理。',
      en: 'Magnetic metal 2D nanoplatelets capture and concentrate targets or bacteria, then SERS identifies them quickly, shortening sample preparation.',
    },
    offers: [
      { zh: '檢體前處理流程評估', en: 'Sample-preparation workflow review' },
      { zh: '樣品測試', en: 'Sample testing' },
      LICENSING,
    ],
    image: imgNanoBio,
    papers: [
      { label: 'Magnetic capturing & Raman enhancing nanoplatelets · Colloids Surf. A 2022', doi: '10.1016/j.colsurfa.2022.129189' },
    ],
    patents: ['TW I631336'],
  },
  {
    id: 'coatings',
    title: { zh: '功能性塗層：抗菌、電磁屏蔽、防蝕', en: 'Functional coatings: antibacterial, EMI shielding, anti-corrosion' },
    maturity: 'published',
    industries: ['coatings', 'electronics'],
    problem: {
      zh: '產品表面需要抗菌、電磁波屏蔽或金屬防蝕，又希望配方水性、更環保。',
      en: 'Your product surfaces need antibacterial action, EMI shielding or corrosion protection — ideally with water-based, greener formulations.',
    },
    approach: {
      zh: '以導電高分子、石墨烯與金屬奈米粒子設計複合塗層；鋼材防蝕則以水溶性聚醯胺酸作為螯合劑。',
      en: 'Composite coatings of conductive polymers, graphene and metal nanoparticles; water-soluble polyamic acid as a chelating agent protects steel.',
    },
    offers: [
      { zh: '配方與塗佈製程評估', en: 'Formulation and coating-process review' },
      { zh: '性能測試與比較報告', en: 'Performance tests and comparison reports' },
      { zh: '共同開發計畫', en: 'Joint development projects' },
    ],
    image: imgSurface,
    papers: [
      { label: 'PEDOT:PSS/GO/Ag antibacterial coatings · Surf. Coat. Technol. 2024', doi: '10.1016/j.surfcoat.2024.130889' },
      { label: 'Conductive polymer–rGO–ferric oxide EMI shielding coatings · Prog. Org. Coat. 2025', doi: '10.1016/j.porgcoat.2025.109078' },
      { label: 'Water-soluble polyamic acid steel protection · ACS Appl. Polym. Mater. 2025', doi: '10.1021/acsapm.5c00989' },
    ],
  },
  {
    id: 'env-substrate',
    title: { zh: '環境汙染物現場檢測基板', en: 'On-site substrates for environmental pollutants' },
    maturity: 'published',
    industries: ['environment'],
    problem: {
      zh: '水中汙染物需要送實驗室分析，無法在現場快速篩檢。',
      en: 'Water pollutants have to go to a lab for analysis; there is no quick on-site screening.',
    },
    approach: {
      zh: '可彎折、超疏水的仿生 SERS 基板能貼附曲面採樣；紙基層析–SERS 平台把分離與檢測整合在一張紙上。',
      en: 'Flexible, superhydrophobic biomimetic SERS substrates sample curved surfaces; paper chromatography–SERS puts separation and detection on one sheet.',
    },
    offers: [
      { zh: '現場檢測方法評估', en: 'On-site method evaluation' },
      { zh: '基板打樣', en: 'Substrate prototypes' },
      { zh: '樣品測試', en: 'Sample testing' },
    ],
    image: imgHero,
    papers: [
      { label: 'Beetle-wing replicated PDMS SERS substrates · Polymers 2023', doi: '10.3390/polym15010191' },
      { label: 'AuNPs@GO paper chromatography–SERS · Spectrochim. Acta A 2026', doi: '10.1016/j.saa.2026.128061' },
    ],
  },
  {
    id: 'printing-resin',
    title: { zh: '3D 列印樹脂改質', en: 'Modified 3D-printing resins' },
    maturity: 'published',
    industries: ['additive'],
    problem: {
      zh: '光固化 3D 列印件強度不足、導熱性差，難以用在功能性零件。',
      en: 'Photocured 3D prints are too weak and conduct heat poorly for functional parts.',
    },
    approach: {
      zh: '以功能化石墨烯奈米片改質光固化樹脂，同時提升機械強度與導熱性。',
      en: 'Functionalized graphene nanosheets modify photocurable resins, raising both mechanical strength and thermal conductivity.',
    },
    offers: [
      { zh: '樹脂配方評估', en: 'Resin formulation review' },
      { zh: '列印件性能測試', en: 'Testing of printed parts' },
      { zh: '共同開發計畫', en: 'Joint development projects' },
    ],
    image: imgDendrimer,
    papers: [
      { label: 'Graphene nanosheet-modified 3D printing resins · ACS Appl. Polym. Mater. 2024', doi: '10.1021/acsapm.4c02181' },
    ],
  },
  {
    id: 'energy',
    title: { zh: '儲能電極與液流電池材料', en: 'Energy-storage electrodes and flow-battery materials' },
    maturity: 'patented',
    industries: ['energy'],
    problem: {
      zh: '需要更高功率、更長壽命的電極材料，或活性更好的液流電池電極。',
      en: 'You need higher-power, longer-life electrode materials, or more active flow-battery electrodes.',
    },
    approach: {
      zh: '開發階層結構碳材與金屬氧化物電極，以大氣電漿同時活化表面、形成觸媒。',
      en: 'Hierarchical carbons and metal-oxide electrodes, with atmospheric plasma that activates the electrode surface and forms the catalyst in one step.',
    },
    offers: [
      { zh: '電極材料評估', en: 'Electrode material evaluation' },
      { zh: '電化學性能測試', en: 'Electrochemical performance tests' },
      LICENSING,
    ],
    image: img2D,
    papers: [
      { label: 'Asphaltene-derived carbon for Li-ion capacitors · J. Energy Storage 2025', doi: '10.1016/j.est.2025.116325' },
      { label: 'Plasma-formed NiCo₂O₄ VRFB electrodes · Surf. Coat. Technol. 2026', doi: '10.1016/j.surfcoat.2026.133287' },
    ],
    patents: ['TW I890484'],
  },
  // —— 開發中：未來研究方向 ——
  {
    id: 'mip-sensor',
    title: { zh: '分子拓印電化學感測（MXene@MIP）', en: 'Molecularly imprinted electrochemical sensing (MXene@MIP)' },
    maturity: 'developing',
    industries: ['medical'],
    problem: {
      zh: '抗體試劑需要冷鏈、批次差異大，希望有穩定、可室溫保存的辨識元件。',
      en: 'Antibody reagents need a cold chain and vary by batch; you want recognition elements that are stable at room temperature.',
    },
    approach: {
      zh: '以分子拓印高分子作為「人工抗體」，搭配 MXene 電極，目標是提升選擇性與再現性。',
      en: 'Molecularly imprinted polymers act as “artificial antibodies” on MXene electrodes, aiming for better selectivity and reproducibility.',
    },
    detail: {
      zh: 'MXene 的製備不直接使用氫氟酸，並以比率式內標訊號校正。',
      en: 'The MXene is made without direct use of HF, and a ratiometric internal standard corrects the signal.',
    },
    offers: [
      { zh: '共同開發與驗證計畫', en: 'Joint development and validation' },
      { zh: '目標分子可行性評估', en: 'Feasibility for your target molecule' },
    ],
    image: imgBiochip,
    papers: [],
    thrust: { zh: '主軸一・主軸二', en: 'Thrusts 1 and 2' },
  },
  {
    id: 'cof-electrolyte',
    title: { zh: 'COF 複合固態電解質', en: 'COF composite solid electrolytes' },
    maturity: 'developing',
    industries: ['energy'],
    problem: {
      zh: '固態高分子電解質的室溫離子導電度不足，限制鋰硫、鋰空氣電池壽命。',
      en: 'Solid polymer electrolytes have low ionic conductivity at room temperature, limiting Li–S and Li–air battery life.',
    },
    approach: {
      zh: '以磺酸化共價有機框架（COF）提供規則離子通道，目標是提高鋰離子遷移數、抑制多硫化鋰的穿梭效應。',
      en: 'Sulfonated covalent organic frameworks (COFs) provide ordered ion channels, aiming to raise the Li⁺ transference number and suppress the polysulfide shuttle effect.',
    },
    offers: [
      { zh: '共同開發與驗證計畫', en: 'Joint development and validation' },
      { zh: '材料評估', en: 'Material evaluation' },
    ],
    image: imgElectrolyte,
    papers: [],
    thrust: { zh: '主軸三', en: 'Thrust 3' },
  },
]

/* ------------------------------------------------------------------ */
/* 3. Patents                                                          */
/* ------------------------------------------------------------------ */

export const industryPatents: { no: string; year: number; title: T }[] = [
  {
    no: 'TW I939135',
    year: 2026,
    title: {
      zh: '具有機金屬框架之雙功能電化學與表面增強拉曼光譜的感測元件',
      en: 'Dual-function electrochemical and SERS sensing device with metal-organic frameworks',
    },
  },
  {
    no: 'TW I939032',
    year: 2026,
    title: {
      zh: '表面增強拉曼散射檢測基板、其製備方法及應用',
      en: 'SERS detection substrate, its preparation method and applications',
    },
  },
  { no: 'TW I890484', year: 2025, title: { zh: '全釩氧化還原液流電池', en: 'All-vanadium redox flow battery' } },
  {
    no: 'TW I840219',
    year: 2024,
    title: {
      zh: '用於表面增強拉曼光譜與電化學測試的可撓性感測元件及其製作方法（2023 台灣創新技術博覽會金牌獎）',
      en: 'Flexible sensing device for SERS and electrochemical testing, and its fabrication (Gold Medal, 2023 Taiwan Innotech Expo)',
    },
  },
  {
    no: 'TW I631336',
    year: 2018,
    title: {
      zh: '磁性金屬二維奈米片及其製造方法（2024 國家新創精進獎）',
      en: 'Magnetic metal 2D nanoplatelets and their manufacture (2024 National Innovation Award)',
    },
  },
]

/* ------------------------------------------------------------------ */
/* 4. Ways to work together                                            */
/* ------------------------------------------------------------------ */

export const collaborationModes: { id: string; title: T; fit: T; deliverables: T; duration: T | null }[] = [
  {
    id: 'project',
    title: { zh: '產學合作計畫', en: 'Joint research project' },
    fit: {
      zh: '要開發新材料、新檢測方法，或解決一個需要研究的製程問題。',
      en: 'Developing a new material or test method, or solving a process problem that needs research.',
    },
    deliverables: {
      zh: '研究計畫書、階段報告、數據與樣品；成果可能形成共同專利。',
      en: 'A research plan, progress reports, data and samples; results may lead to joint patents.',
    },
    /** e.g. { zh: '6–12 個月', en: '6–12 months' } */
    duration: null,
  },
  {
    id: 'consulting',
    title: { zh: '技術諮詢', en: 'Technical consulting' },
    fit: {
      zh: '想先判斷某項技術是否可行，或比較幾種做法。',
      en: 'Checking whether a technology is feasible, or comparing approaches.',
    },
    deliverables: { zh: '技術評估意見與建議方向。', en: 'A technical assessment and recommendations.' },
    duration: null,
  },
  {
    id: 'testing',
    title: { zh: '樣品分析', en: 'Sample analysis' },
    fit: {
      zh: '手上已有材料或產品，需要拉曼／SERS 光譜或電化學量測數據。',
      en: 'You have a material or product and need Raman/SERS or electrochemical data.',
    },
    deliverables: { zh: '量測數據與分析報告。', en: 'Measurement data and an analysis report.' },
    duration: null,
  },
  {
    id: 'licensing',
    title: { zh: '專利技術授權', en: 'Patent licensing' },
    fit: { zh: '想直接導入王冠勛博士參與發明的專利技術。', en: 'Adopting a patented technology that Dr. Wang co-invented.' },
    deliverables: {
      zh: '授權條件依專利權人（學校）規定洽談。',
      en: 'Terms are negotiated under the patent holder’s (university’s) rules.',
    },
    duration: null,
  },
  {
    id: 'talent',
    title: { zh: '人才培育', en: 'Talent development' },
    fit: {
      zh: '希望提早認識具相關訓練的研究生。',
      en: 'Getting to know graduate students with relevant training early.',
    },
    deliverables: {
      zh: '合作題目可由研究生參與執行，畢業後可優先媒合。',
      en: 'Graduate students can take part in the joint project and be introduced to you first on graduation.',
    },
    duration: null,
  },
]
