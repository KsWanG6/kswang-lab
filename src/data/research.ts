/**
 * Research data for the Research page — edit this file as the work moves forward.
 *
 * Text is bilingual: { zh: '中文', en: 'English' }. A plain string is shown in both languages.
 * Any field left as `null` is simply not shown on the page, so the page never displays a
 * placeholder. Fill a field in and it appears in the right place.
 * Content follows "未來研究發展方向及構想" (2026-08) and the lab's publication list.
 */
import type { T } from '../lib/i18n'
import type { SceneId } from '../components/science/scenes'
import imgBiochip from '../assets/illustrations/ec-sers-biochip.jpg'
import imgNanoBio from '../assets/illustrations/nano-bio.jpg'
import imgSurface from '../assets/illustrations/surface-coatings.jpg'
import imgDendrimer from '../assets/illustrations/dendrimer.jpg'
import imgNanoarray from '../assets/illustrations/nanoarray.jpg'

export interface Paper {
  title: string
  venue: string
  year: number
  doi: string
  note?: T
}

/* ------------------------------------------------------------------ */
/* 1. Page status                                                      */
/* ------------------------------------------------------------------ */

export const researchMeta = {
  /** Shown as "Updated …" — change it whenever you edit this file */
  updated: '2026-12-23',
}

/* ------------------------------------------------------------------ */
/* 2. Future research thrusts                                          */
/* ------------------------------------------------------------------ */

/** planned = not started · active = under way · results = first results published */
export type ThrustState = 'planned' | 'active' | 'results'

export const THRUST_STATE_LABEL: Record<ThrustState, T> = {
  planned: { zh: '規劃中', en: 'Planned' },
  active: { zh: '進行中', en: 'In progress' },
  results: { zh: '已有初步成果', en: 'First results' },
}

export interface Thrust {
  id: string
  stage: T
  title: T
  field: T
  accent: string
  /** Schematic animation shown on the card (components/science/scenes.ts) */
  scene: SceneId
  state: ThrustState
  /** The question in one sentence */
  question: T
  /** How the lab will answer it */
  approach: T
  /** Measurable targets from the research plan */
  milestones: T[]
  /** Ids of current research areas this grows out of */
  buildsOn: string[]
  /** Lab papers this direction starts from */
  priorWork: Paper[]
  /** Who can join: Join Us topics and Industry technologies built on this thrust */
  /** Open student topics, by their ids in recruitment.ts; the first one is what the link opens */
  topics: string[]
  /** Technology open to industry, by its id in industry.ts */
  tech: string
  /** Progress note, e.g. 'MXene exfoliation optimized; MIP films under test (2027-03)' */
  progress: T | null
  /** Funding, e.g. 'NSTC project 115-2221-E-…' */
  funding: T | null
  /** Collaborators, e.g. 'Hemodialysis samples with ○○ Hospital' */
  partners: T | null
}

export const thrusts: Thrust[] = [
  {
    id: 'mxene-mip',
    stage: { zh: '主軸一', en: 'Thrust 1' },
    title: { zh: 'MXene@MIP 電化學感測平台', en: 'MXene@MIP electrochemical sensing platform' },
    field: { zh: '精準醫療感測', en: 'Precision-medicine sensing' },
    accent: 'bg-ios-blue',
    scene: 'mip',
    state: 'planned',
    question:
      { zh: '分子拓印電極能否直接在透析病人血清中，快速、具選擇性且可重現地定量蛋白質結合型尿毒素（硫酸對甲酚 p-cresyl sulfate、硫酸吲哚酚 indoxyl sulfate）？', en: 'Can a molecularly imprinted electrode quantify protein-bound uremic toxins (p-cresyl sulfate, indoxyl sulfate) directly in dialysis patients’ serum — fast, selective and reproducible?' },
    approach:
      { zh: '以電化學蝕刻製備、不直接使用氫氟酸的 Ti₃C₂Tₓ MXene 作為導電骨架，電聚合分子拓印薄膜作為辨識層，並加入比率式內標訊號，讓微分脈衝伏安法（DPV）與電化學阻抗頻譜（EIS）在真實樣品中仍能定量。', en: 'Ti₃C₂Tₓ MXene, electrochemically etched without direct use of hydrofluoric acid, as the conductive scaffold; electropolymerized MIP films as the recognition layer; and a ratiometric internal standard so that differential pulse voltammetry (DPV) and electrochemical impedance spectroscopy (EIS) stay quantitative in real samples.' },
    milestones: [
      { zh: '不直接使用氫氟酸的 MXene 製備（NaBF₄/HCl 脈衝電化學蝕刻）', en: 'MXene synthesis without direct use of HF (pulsed electrochemical etching in NaBF₄/HCl)' },
      { zh: '拓印因子 > 3；可選擇加入 CuₓO／NiO 異質結構', en: 'Imprinting factor > 3; optional CuₓO/NiO heterostructures' },
      { zh: 'DPV＋EIS 雙訊號讀取，搭配比率式內標', en: 'DPV + EIS dual readout with ratiometric internal standard' },
      { zh: '血清／透析液實測，與 LC-MS/MS 比對（回收率 90–110%）', en: 'Serum / dialysate validation vs. LC-MS/MS (recovery 90–110%)' },
    ],
    buildsOn: ['sers', 'nanoarray', 'surface'],
    priorWork: [
      {
        title: 'Electric field-stimulated Raman scattering enhancing biochips fabricated by Au nano-islands deposited on laser-scribed 3D graphene for uremic toxins detection',
        venue: 'J. Taiwan Inst. Chem. Eng.',
        year: 2024,
        doi: '10.1016/j.jtice.2023.105115',
      },
      {
        title: 'Hybrid metal-organic frameworks decorated with gold nanoparticles for EC-SERS detection of uremic toxins',
        venue: 'J. Ind. Eng. Chem.',
        year: 2025,
        doi: '10.1016/j.jiec.2025.08.043',
      },
    ],
    topics: ['mxene-green', 'mip-uremic'],
    tech: 'mip-sensor',
    progress: null,
    funding: null,
    partners: null,
  },
  {
    id: 'cof-pec',
    stage: { zh: '主軸二', en: 'Thrust 2' },
    title: { zh: 'COF-MIP 可見光光電化學陣列晶片', en: 'COF-MIP visible-light photoelectrochemical array chip' },
    field: { zh: '液態切片與癌症早期診斷', en: 'Liquid biopsy & early cancer diagnosis' },
    accent: 'bg-ios-purple',
    scene: 'pec',
    state: 'planned',
    question:
      { zh: '全有機 COF 光電極搭配超薄分子拓印層，能否在不用抗體、酵素與重金屬的情況下，以 pg/mL 等級偵測腫瘤標記與 miRNA？', en: 'Can all-organic COF photoelectrodes with ultrathin MIP layers detect tumor markers and miRNA at pg/mL level — without antibodies, enzymes or heavy metals?' },
    approach:
      { zh: '以可見光（≥ 420 nm）驅動的 π 共軛 COF（TpPa-1、TAPB-BTCA）為光電極，上方覆蓋聚多巴胺或胜肽核酸（PNA）輔助的分子拓印層，在四通道陣列晶片上以比率式讀取。', en: 'π-conjugated COFs (TpPa-1, TAPB-BTCA) driven by visible light (≥ 420 nm), topped with polydopamine or peptide nucleic acid (PNA)-assisted MIP layers, read out ratiometrically on a 4-channel array chip.' },
    milestones: [
      { zh: '聚多巴胺 MIP（< 20 nm）偵測 CEA、AFP、PSA，目標 LOD < 1 pg/mL', en: 'Polydopamine MIP (< 20 nm) for CEA, AFP, PSA — target LOD < 1 pg/mL' },
      { zh: 'PNA 輔助 MIP 偵測 miR-21，可分辨單一鹼基錯配', en: 'PNA-assisted MIP for miR-21 with single-base mismatch discrimination' },
      { zh: '四通道陣列晶片，以 AND 邏輯閘降低偽陽性', en: '4-channel array chip with AND-gate logic to cut false positives' },
      { zh: '標準化 450 nm 光電化學平台；與 ELISA 交叉驗證', en: 'Standardized 450 nm PEC platform; ELISA cross-validation' },
    ],
    buildsOn: ['sers', 'nanobio', 'polymer'],
    priorWork: [
      {
        title: 'Simultaneous detection of SARS-CoV-2 S1 protein by using flexible electrochemical and Raman enhancing biochip',
        venue: 'Biosens. Bioelectron.',
        year: 2024,
        doi: '10.1016/j.bios.2024.116021',
      },
    ],
    topics: ['cof-pec'],
    tech: 'mip-sensor',
    progress: null,
    funding: null,
    partners: null,
  },
  {
    id: 'cof-battery',
    stage: { zh: '主軸三', en: 'Thrust 3' },
    title: { zh: 'COF 固態電解質與固態鋰電池', en: 'COF-based solid electrolytes for solid-state lithium batteries' },
    field: { zh: '下一代儲能', en: 'Next-generation energy storage' },
    accent: 'bg-ios-orange',
    scene: 'ion',
    state: 'planned',
    question:
      { zh: '功能化 COF 的規則奈米孔道，能否在室溫下快速傳導 Li⁺，同時阻擋多硫化物，用於全固態鋰硫與鋰空氣電池？', en: 'Can the ordered nanochannels of functionalized COFs conduct Li⁺ fast enough at room temperature while blocking polysulfides, in all-solid-state Li–S and Li–air cells?' },
    approach:
      { zh: '磺酸化單離子傳導 COF 複合電解質、富含氮與氧的 COF 硫宿主材料，以及 CoTAPP-COF 雙功能空氣正極——同一個「規則結合位點」的設計概念，用在離子篩分。', en: 'Sulfonated single-ion-conducting COF composite electrolytes, N/O-rich COF sulfur hosts and CoTAPP-COF bifunctional air cathodes — one design idea, regular binding sites, applied to ion sieving.' },
    milestones: [
      { zh: '磺酸化 COF 複合高分子電解質（CPE）：室溫離子導電度 ≥ 10⁻⁴ S·cm⁻¹，鋰離子遷移數 > 0.7', en: 'Sulfonated COF composite polymer electrolyte (CPE): ionic conductivity ≥ 10⁻⁴ S·cm⁻¹ at room temperature, Li⁺ transference number > 0.7' },
      { zh: 'TpPa-COF 硫宿主材料：300 次循環後容量保持率 > 80%', en: 'TpPa-COF sulfur host: > 80% capacity retention after 300 cycles' },
      { zh: 'CoTAPP-COF 氧還原／氧析出（ORR/OER）雙功能正極：充放電電壓差 < 0.8 V', en: 'CoTAPP-COF bifunctional ORR/OER cathode: charge–discharge voltage gap < 0.8 V' },
      { zh: '建立三種 COF 系統的合成–結構–性能關係圖', en: 'Synthesis–structure–performance map across three COF systems' },
    ],
    buildsOn: ['polymer'],
    priorWork: [
      {
        title: 'Development of asphaltene-derived hierarchically activated carbon and carbon-coated Li4Ti5O12 for high-performance lithium-ion capacitors',
        venue: 'J. Energy Storage',
        year: 2025,
        doi: '10.1016/j.est.2025.116325',
      },
      {
        title: 'Simultaneous surface activation and NiCo2O4 catalyst formation for efficient VRFB electrodes using atmospheric pressure plasma jet',
        venue: 'Surf. Coat. Technol.',
        year: 2026,
        doi: '10.1016/j.surfcoat.2026.133287',
      },
    ],
    topics: ['cof-electrolyte'],
    tech: 'cof-electrolyte',
    progress: null,
    funding: null,
    partners: null,
  },
]

export const values: { title: T; text: T }[] = [
  {
    title: { zh: '化學選擇性', en: 'Chemical selectivity' },
    text: { zh: '以 MIP 與 COF 的分子級結合位點，取代依賴物理吸附或抗體的辨識方式。', en: 'Molecular-level binding sites in MIPs and COFs replace recognition that relies on physical adsorption or antibodies.' },
  },
  {
    title: { zh: '可定量、可重現', en: 'Quantitative & reproducible' },
    text: { zh: '比率式內標訊號、阻抗與拉曼品管——追求真實樣品中的可靠性，而不只是最低偵測極限。', en: 'Ratiometric internal-standard signals, impedance and Raman quality control — reliability in real samples, not only record-low detection limits.' },
  },
  {
    title: { zh: '跨領域延伸', en: 'Cross-field extensibility' },
    text: { zh: '同一個設計理念——規則、可調的奈米結合位點——同時用於生物分子辨識與電池中的離子篩分。', en: 'One design philosophy — regular, tunable nanoscale binding sites — serves both biomolecule recognition and ion sieving in batteries.' },
  },
]

/* ------------------------------------------------------------------ */
/* 3. Published groundwork                                             */
/* ------------------------------------------------------------------ */

export interface Area {
  id: string
  title: T
  short: T
  image: string
  question: T
  description: T
  topics: T[]
  papers: Paper[]
}

export const areas: Area[] = [
  {
    id: 'sers',
    title: { zh: '光電感測與電磁增強（SERS）', en: 'Optoelectronic Sensing and Electromagnetic Enhancement (SERS)' },
    short: { zh: 'SERS 與感測', en: 'SERS & sensing' },
    image: imgBiochip,
    question: { zh: '如何讓拉曼與電化學檢測更靈敏、可重現、可攜帶？', en: 'How do we make Raman and electrochemical detection sensitive, reproducible and portable?' },
    description:
      { zh: '以表面增強拉曼散射（SERS）與電化學平台檢測生物分子與汙染物，涵蓋金銀奈米島陣列、雷射誘導石墨烯電極，以及同時讀取電訊號與拉曼訊號的可撓性晶片。', en: 'Surface-enhanced Raman scattering (SERS) and electrochemical platforms for detecting biomolecules and pollutants. Work spans Au/Ag nano-island arrays, laser-scribed graphene electrodes and flexible chips that combine electrical and Raman readout.' },
    topics: [
      { zh: 'SARS-CoV-2 S1 蛋白', en: 'SARS-CoV-2 S1 protein' },
      { zh: '尿毒素', en: 'Uremic toxins' },
      { zh: '金奈米島', en: 'Au nano-islands' },
      { zh: '雷射誘導石墨烯', en: 'Laser-scribed graphene' },
      { zh: '可撓性生物晶片', en: 'Flexible biochips' },
      'MOF EC-SERS',
    ],
    papers: [
      {
        title: 'Simultaneous detection of SARS-CoV-2 S1 protein by using flexible electrochemical and Raman enhancing biochip',
        venue: 'Biosensors and Bioelectronics',
        year: 2024,
        doi: '10.1016/j.bios.2024.116021',
        note: { zh: '代表作', en: 'Representative work' },
      },
      {
        title: 'Electric field-stimulated Raman scattering enhancing biochips fabricated by Au nano-islands deposited on laser-scribed 3D graphene for uremic toxins detection',
        venue: 'Journal of the Taiwan Institute of Chemical Engineers',
        year: 2024,
        doi: '10.1016/j.jtice.2023.105115',
      },
      {
        title: 'Reproducible SERS substrates manipulated by interparticle spacing and particle diameter of gold nano-island array using in-situ thermal evaporation',
        venue: 'Spectrochimica Acta Part A',
        year: 2023,
        doi: '10.1016/j.saa.2023.123190',
      },
    ],
  },
  {
    id: 'nanobio',
    title: { zh: '奈米技術與生物技術', en: 'Nanotechnology and Biotechnology' },
    short: { zh: '奈米生醫', en: 'Nano-bio' },
    image: imgNanoBio,
    question: { zh: '一種奈米材料能否同時捕捉、檢測與治療？', en: 'Can one nanomaterial capture, detect and treat at the same time?' },
    description:
      { zh: '為生醫應用設計的奈米混成材料：磁性捕捉、溫度應答奈米膠囊，以及石墨烯載體，讓單一材料兼具檢測、捕捉或治療功能。', en: 'Nano-hybrids built for biomedical use: magnetic capture, thermo-responsive nanocapsules and graphene-based carriers that let one material detect, capture or treat.' },
    topics: [
      { zh: '細菌檢測', en: 'Bacteria detection' },
      { zh: '磁性奈米粒子', en: 'Magnetic nanoparticles' },
      { zh: '熱治療', en: 'Hyperthermia' },
      { zh: '溫度應答奈米膠囊', en: 'Thermo-responsive nanocapsules' },
      { zh: '氧化石墨烯', en: 'Graphene oxide' },
    ],
    papers: [
      {
        title: 'Reduced graphene oxide nanosheets decorated with core-shell of Fe3O4-Au nanoparticles for rapid SERS detection and hyperthermia treatment of bacteria',
        venue: 'Spectrochimica Acta Part A',
        year: 2022,
        doi: '10.1016/j.saa.2022.121578',
      },
      {
        title: 'Intelligent and thermo-responsive Au-pluronic F127 nanocapsules for Raman-enhancing detection of biomolecules',
        venue: 'Spectrochimica Acta Part A',
        year: 2022,
        doi: '10.1016/j.saa.2022.121475',
      },
      {
        title: 'Fabrication of in situ magnetic capturing and Raman enhancing nanoplatelets for detection of bacteria and biomolecules',
        venue: 'Colloids and Surfaces A',
        year: 2022,
        doi: '10.1016/j.colsurfa.2022.129189',
      },
    ],
  },
  {
    id: 'surface',
    title: { zh: '功能性塗層與表面工程', en: 'Functional Coatings and Surface Engineering' },
    short: { zh: '表面與塗層', en: 'Surfaces & coatings' },
    image: imgSurface,
    question: { zh: '表面化學如何決定塗層或感測器的功能？', en: 'How does the chemistry of a surface decide what a coating or sensor can do?' },
    description:
      { zh: '設計並分析塗層與感測界面的表面，用於抗菌、電磁波屏蔽與鋼材防蝕。', en: 'Surface engineering and characterization for functional coatings and sensor interfaces, including antibacterial coatings, electromagnetic interference (EMI) shielding and corrosion protection for steel.' },
    topics: [
      { zh: '抗菌塗層', en: 'Antibacterial coatings' },
      { zh: '電磁屏蔽', en: 'EMI shielding' },
      { zh: '防蝕', en: 'Corrosion protection' },
      'PEDOT:PSS',
      { zh: '自組裝界面', en: 'Self-assembled interfaces' },
    ],
    papers: [
      {
        title: 'Electrochemical polymerization of PEDOT:PSS with graphene oxide and silver nanoparticles for antibacterial coating and SERS detection',
        venue: 'Surface & Coatings Technology',
        year: 2024,
        doi: '10.1016/j.surfcoat.2024.130889',
      },
      {
        title: 'Conductive polymer–reduced graphene oxide-coupled ferric oxide composite coatings for electromagnetic wave shielding',
        venue: 'Progress in Organic Coatings',
        year: 2025,
        doi: '10.1016/j.porgcoat.2025.109078',
      },
      {
        title: 'Eco-friendly hybrid materials for steel protection using a water-soluble polyamic acid as chelating agent',
        venue: 'ACS Applied Polymer Materials',
        year: 2025,
        doi: '10.1021/acsapm.5c00989',
      },
    ],
  },
  {
    id: 'polymer',
    title: { zh: '高分子複合材料與生物高分子合成', en: 'Polymer Composite and Biopolymer Synthesis' },
    short: { zh: '高分子', en: 'Polymers' },
    image: imgDendrimer,
    question: { zh: '高分子結構如何讓材料具應答性、強韌且易於加工？', en: 'How can polymer architecture make materials responsive, robust and easy to process?' },
    description:
      { zh: '樹枝狀與線性–樹枝狀高分子、自組裝奈米膠囊與石墨烯填充樹脂，用於強韌基板、可撓性感測器與應答型材料。', en: 'Dendritic and linear-dendritic polymers, self-assembled nanocapsules and graphene-filled resins, designed for robust substrates, flexible sensors and responsive materials.' },
    topics: [
      { zh: '樹枝狀高分子', en: 'Dendritic polymers' },
      { zh: '奈米膠囊', en: 'Nanocapsules' },
      { zh: '3D 列印樹脂', en: '3D-printing resins' },
      { zh: '石墨烯奈米片', en: 'Graphene nanosheets' },
      { zh: '聚醯亞胺', en: 'Polyimides' },
    ],
    papers: [
      {
        title: 'Preparation of amphiphilic Ag-polyethylenimine dendritic polymer nanocapsules for surface-enhanced Raman scattering detection',
        venue: 'ACS Applied Polymer Materials',
        year: 2024,
        doi: '10.1021/acsapm.3c02978',
        note: { zh: '期刊封面', en: 'Cover image' },
      },
      {
        title: 'Functionalization of graphene nanosheets-3D printing resins for improvement of mechanical properties and thermal conductivity',
        venue: 'ACS Applied Polymer Materials',
        year: 2024,
        doi: '10.1021/acsapm.4c02181',
      },
      {
        title: 'Thermoresponsive SERS nanocapsules constructed by linear-dendritic poly(urea/malonamide) for tunable biomolecule detection',
        venue: 'ACS Applied Polymer Materials',
        year: 2022,
        doi: '10.1021/acsapm.1c01226',
        note: { zh: '期刊封面', en: 'Cover image' },
      },
    ],
  },
  {
    id: 'nanoarray',
    title: { zh: '金屬奈米粒子與奈米陣列', en: 'Metal Nanoparticles and Nanoarrays' },
    short: { zh: '奈米陣列', en: 'Nanoarrays' },
    image: imgNanoarray,
    question: { zh: '有序金屬奈米結構如何帶來強、均勻且乾淨的拉曼增強？', en: 'How do ordered metal nanostructures give strong, uniform and clean Raman enhancement?' },
    description:
      { zh: '在具光捕獲效果的倒金字塔微陣列上沉積銀奈米島、以陽極氧化鋁複製的聚醯胺奈米柱陣列，以及大氣電漿改質的 Au@MoS2 混成材料，用於乾淨、超靈敏的 SERS。', en: 'Ag nano-islands on light-capturing inverted-pyramid microarrays, polyamide nanorod arrays replicated from anodic aluminum oxide, and plasma-modified Au@MoS2 hybrids for clean, ultrasensitive SERS.' },
    topics: [
      { zh: '銀奈米島', en: 'Ag nano-islands' },
      { zh: '倒金字塔微陣列', en: 'Inverted-pyramid microarrays' },
      { zh: 'AAO 複製奈米柱', en: 'AAO-replicated nanorods' },
      'Au@MoS2',
      { zh: '大氣電漿', en: 'Atmospheric plasma' },
    ],
    papers: [
      {
        title: 'Light-capture capability based flexible negative pyramid microarrays coated with silver nano-islands for SERS detection',
        venue: 'Chemical Engineering Journal',
        year: 2025,
        doi: '10.1016/j.cej.2025.168060',
      },
      {
        title: 'Self-assembly and reducing agent-free Au@MoS2 nanosheet hybrids with atmospheric plasma modification for ultrasensitive SERS detection',
        venue: 'Surface & Coatings Technology',
        year: 2026,
        doi: '10.1016/j.surfcoat.2026.133476',
      },
    ],
  },
]
