/**
 * Patents, conference papers, honors and non-SCI journal papers, taken from the CV
 * (個人履歷表-王冠勛, 2026-09). Newest first.
 */
import type { T } from '../lib/i18n'

export interface Achievement {
  year: number
  /** Bilingual { zh, en }, or a plain string shown in both languages */
  text: T
}

export const patents: Achievement[] = [
  {
    year: 2026,
    text: { zh: '劉定宇、彭廣誌、王冠勛、陳韻竹，具有機金屬框架之雙功能電化學與表面增強拉曼光譜的感測元件，中華民國專利 TW I939135。', en: 'Dual-function electrochemical and SERS sensing device with metal-organic frameworks. Taiwan patent TW I939135 (inventors include Ting-Yu Liu and Kuan-Syun Wang).' },
  },
  {
    year: 2026,
    text: { zh: '劉定宇、林辰陽、王冠勛、陳韻竹，表面增強拉曼散射檢測基板、其製備方法及應用，中華民國專利 TW I939032。', en: 'SERS detection substrate, its preparation method and applications. Taiwan patent TW I939032 (inventors include Ting-Yu Liu and Kuan-Syun Wang).' },
  },
  {
    year: 2025,
    text: { zh: '劉定宇、賴兆麒、劉宛柔、簡明彥、王冠勛、陳韻竹、林建宏，全釩氧化還原液流電池，中華民國專利 TW I890484。', en: 'All-vanadium redox flow battery. Taiwan patent TW I890484 (inventors include Ting-Yu Liu and Kuan-Syun Wang).' },
  },
  {
    year: 2024,
    text: { zh: '劉定宇、王冠勛、陳韻竹、管采榆、褚昱茹、鄭如忠、王玉麟，用於表面增強拉曼光譜與電化學測試的可撓性感測元件及其製作方法，中華民國專利 TW I840219。', en: 'Flexible sensing device for SERS and electrochemical testing, and its fabrication. Taiwan patent TW I840219 (inventors include Ting-Yu Liu and Kuan-Syun Wang).' },
  },
  {
    year: 2018,
    text: { zh: '劉定宇、陳玨伶、王冠勛、詹子儀、王玉麟、林江珍、宮非，磁性金屬二維奈米片及其製造方法，中華民國專利 TW I631336。', en: 'Magnetic metal 2D nanoplatelets and their manufacture. Taiwan patent TW I631336 (inventors include Ting-Yu Liu and Kuan-Syun Wang).' },
  },
]

export const conferencePapers: Achievement[] = [
  {
    year: 2026,
    text: 'Kuan-Syun Wang, Guang-Zhi Peng, Wei-Han Lo, Ting-Yu Liu. Nanoparticle arrays manufacturing for Raman enhancing sensors in biomedical and environmental detection. Micro & Nano Manufacturing, 11, 2(1).',
  },
  {
    year: 2023,
    text: 'Kuan-Syun Wang, Chen-Yang Lin, Ri-Hao Yeh, Gong-De Lin, Qi-Yang Xu, Ting-Yu Liu, Ru-Jong Jeng. Precise synthesis of thiol-end group dendritic polymers decorated with gold nanoparticles immobilized on amino-functionalized graphene oxide thin film for SERS detection. 2023 1st International Symposium on Carbon Materials (ISCM-1), Tainan, Taiwan (Poster) — Best Poster Award-Excellence.',
  },
  {
    year: 2021,
    text: 'Kuan-Syun Wang, Guang-Zhi Peng, Ting-Yu Liu et al. The thiol-end group dendritic polymer graft Au nanoparticle arrays on low-damage plasma treated CVD-graphene TEM grid as highly efficient SERS platform. TACT 2021 International Thin Films Conference, Taipei, Taiwan (Poster) — Best Poster Award.',
  },
  {
    year: 2019,
    text: 'Kuan-Syun Wang, Yu-Wei Cheng, Ren-Yu Liao, Ting-Yu Liu et al. Dendritic surfactants acting as graphene oxide dispersants and Ag nucleation sites for surface enhance Raman scattering. 2019 EMN Amsterdam Meeting, Amsterdam, the Netherlands (Oral presentation).',
  },
]

export const honors: Achievement[] = [
  {
    year: 2024,
    text: { zh: '2024 年國家新創精進獎 — 磁性金屬二維奈米片於磁分離及 SERS 快速生醫檢測平台技術（劉定宇、王玉麟、王冠勛、陳韻竹、陳正雄、韓吟宜）。', en: '2024 National Innovation Award (國家新創精進獎) — magnetic metal 2D nanoplatelets for magnetic separation and rapid SERS biomedical detection (team including Ting-Yu Liu and Kuan-Syun Wang).' },
  },
  {
    year: 2024,
    text: { zh: '2024 華立創新材料大賽 入選獎（擔任指導老師）— 電光銀樹：樹枝狀銀奈米結構之電化學-SERS 檢測晶片。', en: '2024 Wah Lee Innovative Materials Competition, Finalist (as student-team advisor) — dendritic silver nanostructure electrochemical-SERS test chip.' },
  },
  {
    year: 2023,
    text: { zh: '2023 年台灣創新技術博覽會 金牌獎 — 用於表面增強拉曼光譜與電化學測試的可撓性感測元件及其製作方法。', en: '2023 Taiwan Innotech Expo, Gold Medal — flexible sensing device for SERS and electrochemical testing, and its fabrication.' },
  },
  {
    year: 2023,
    text: { zh: '2023 華立創新材料大賽 優選獎（擔任指導老師）— 無限輪迴：光催化降解及可循環使用之 SERS 檢測晶片。', en: '2023 Wah Lee Innovative Materials Competition, Merit Award (as student-team advisor) — recyclable SERS test chip with photocatalytic degradation.' },
  },
  {
    year: 2023,
    text: { zh: '2023 第七屆臺灣碳材料學術研討會 海報論文競賽 佳作 — Gold nanoparticles deposited on laser-scribed 3D graphene as electric field-induced SERS biochips for uremic toxins detection.', en: '2023 7th Taiwan Carbon Materials Conference, Poster Competition Honorable Mention — Gold nanoparticles deposited on laser-scribed 3D graphene as electric field-induced SERS biochips for uremic toxins detection.' },
  },
  {
    year: 2023,
    text: '2023 1st International Symposium on Carbon Materials (ISCM-1) — Best Poster Award-Excellence.',
  },
  {
    year: 2021,
    text: 'TACT 2021 International Thin Films Conference — Best Poster Award (Fabrication of floating Ag and graphene-based SERS substrate).',
  },
]

export const otherJournalPapers: Achievement[] = [
  {
    year: 2017,
    text: { zh: '劉定宇*、王冠勛、詹子儀、林佑玹、劉騏鳴，石墨烯-金奈米金屬陣列於表面增強拉曼(SERS)檢測之應用，化學，第 75 卷，第 4 期，367–377 頁。', en: 'Ting-Yu Liu*, Kuan-Syun Wang, et al. Applications of graphene–gold nanoparticle arrays in surface-enhanced Raman scattering (SERS) detection. Chemistry (化學), 75(4), 367–377 (in Chinese).' },
  },
]
