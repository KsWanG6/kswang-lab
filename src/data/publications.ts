/**
 * Publication data for the Publications page — edit this file when a paper is published.
 *
 * Add a new paper at the top of the list. Topics and author roles are worked out
 * automatically (see the rules below), so a new entry only needs the fields of `Publication`.
 * Complete SCI list from the CV (2014–2026); the CV lists [12] and [13] twice, kept once.
 */
export interface Publication {
  year: number
  title: string
  /** Journal, volume, pages and notes such as (Co-first author) or [Cover Image] */
  journalMeta: string
  /** Authors; * marks a corresponding author */
  authors: string
  doi?: string
  /** Override the automatic topic tags */
  topics?: TopicId[]
}

export const publicationsMeta = {
  /** Shown as "Updated …" — change it whenever you edit this file */
  updated: '2026-12-11',
  hIndex: 15,
  scholarUrl: 'https://scholar.google.com.tw/citations?hl=zh-TW&user=h_dKk_8AAAAJ&view_op=list_works&sortby=pubdate',
  /** The PI's name as it appears in author lists */
  piName: 'Kuan-Syun Wang',
}

/* ------------------------------------------------------------------ */
/* Topics: keyword rules over the title (case-insensitive)             */
/* ------------------------------------------------------------------ */

export const TOPICS = [
  { id: 'sers', label: { zh: 'SERS 與拉曼', en: 'SERS & Raman' }, words: ['sers', 'raman'] },
  { id: 'electrochem', label: { zh: '電化學', en: 'Electrochemistry' }, words: ['electrochem', 'electrode', 'ec-sers', 'redox', 'oxygen reduction', 'electrolyte', 'capacitor', 'battery', 'vrfb'] },
  { id: 'bio', label: { zh: '生醫', en: 'Biomedical' }, words: ['bacteria', 'sars', 'uremic', 'biomolecule', 'protein', 'hyperthermia', 'biochip', 'cancer', 'tumor', 'virus', 'antibacterial'] },
  { id: 'environment', label: { zh: '環境', en: 'Environment' }, words: ['environment', 'pollut', 'dye', 'pesticide', 'photodegradation', 'malachite'] },
  { id: 'coatings', label: { zh: '塗層與表面', en: 'Coatings & surfaces' }, words: ['coating', 'shielding', 'corrosion', 'steel', 'plasma', 'surface activation'] },
  { id: 'polymer', label: { zh: '高分子', en: 'Polymers' }, words: ['polymer', 'dendri', 'polyimide', 'polyamide', 'pluronic', 'pedot', 'resin', 'nanocapsule', 'polyamic', 'pdms', 'polyurethane', 'poly('] },
  { id: 'carbon2d', label: { zh: '二維與碳材料', en: '2D & carbon materials' }, words: ['graphene', 'mos2', 'mxene', 'nanosheet', 'nanoplatelet', 'carbon', 'go '] },
  { id: 'energy', label: { zh: '能源與觸媒', en: 'Energy & catalysis' }, words: ['battery', 'capacitor', 'vrfb', 'oxygen reduction', 'electrolyte', 'catalyst', 'energy', 'lithium'] },
] as const

export type TopicId = (typeof TOPICS)[number]['id']

export const topicsOf = (p: Publication): TopicId[] => {
  if (p.topics) return p.topics
  const t = ` ${p.title.toLowerCase()} `
  return TOPICS.filter((x) => x.words.some((w) => t.includes(w))).map((x) => x.id)
}

/** Author role of the PI in this paper */
export const roleOf = (p: Publication) => {
  const authors = p.authors.split(',').map((a) => a.trim())
  const me = authors.find((a) => a.replace('*', '') === publicationsMeta.piName)
  return {
    first: authors[0]?.replace('*', '') === publicationsMeta.piName || /co-first author/i.test(p.journalMeta),
    /** Shares first authorship */
    coFirst: /co-first author/i.test(p.journalMeta),
    corresponding: !!me && me.includes('*'),
    cover: /cover image/i.test(p.journalMeta),
  }
}

export const publications: Publication[] = [
  // 2026
  {
    year: 2026,
    title:
      'SERS substrate of polyamide replicated anodic aluminum oxide nanorod arrays for uremic toxins detection',
    journalMeta: 'Spectrochimica Acta Part A: Molecular and Biomolecular Spectroscopy, 364, 128516 (SCI) (Co-first author)',
    doi: '10.1016/j.saa.2026.128516',
    authors: 'Wei-Han Lo, Kuan-Syun Wang, Yong-Yi Lo, Ren-Jei Chung, Tetsu Yonezawa, Ting-Yu Liu',
  },
  {
    year: 2026,
    title:
      'Sustainable AuNPs@GO paper-based SERS platform with integrated chromatography for point-of-care environmental sensing',
    journalMeta: 'Spectrochimica Acta Part A: Molecular and Biomolecular Spectroscopy, 360, 128061 (SCI)',
    doi: '10.1016/j.saa.2026.128061',
    authors: 'Kuan-Syun Wang, Yi-Qun Tseng, Ying-Chih Liao, Wei-Bor Tsai, Ting-Yu Liu',
  },
  {
    year: 2026,
    title:
      'Self-assembly and reducing agent-free Au@MoS2 nanosheet hybrids with atmospheric plasma modification for ultrasensitive SERS detection',
    journalMeta: 'Surface & Coatings Technology, 529, 133476 (SCI)',
    doi: '10.1016/j.surfcoat.2026.133476',
    authors: 'Kuan-Syun Wang, Yi-Qun Tseng, Huang Chi-Chieh, Ting-Yu Liu',
  },
  {
    year: 2026,
    title:
      'Simultaneous surface activation and NiCo2O4 catalyst formation for efficient VRFB electrodes using atmospheric pressure plasma jet',
    journalMeta: 'Surface & Coatings Technology, 133287 (SCI)',
    doi: '10.1016/j.surfcoat.2026.133287',
    authors: 'Ahmad Nur Riza, Song-Yu Chen, Kuan-Syun Wang, Yu-Lin Kuo, Ting-Yu Liu, Fikiru Tafase Mosisa',
  },

  // 2025
  {
    year: 2025,
    title:
      'Synthesis and characterization of CuO-ZnO/rGO nanocomposite using one-step hydrothermal method for photodegradation of malachite green (MG) dyes',
    journalMeta: 'Journal of the Taiwan Institute of Chemical Engineers, 106471 (SCI)',
    doi: '10.1016/j.jtice.2025.106471',
    authors:
      'Andri Hardiansyah, Rifqi Fajar Maulana, Murni Handayani, Kuan-Syun Wang, Canggih Setya Budi, Nurfina Yudasari, Isnaeni Isnaeni, Yu-Wei Cheng, Ting-Yu Liu',
  },
  {
    year: 2025,
    title:
      'Light-capture capability based flexible negative pyramid microarrays coated with silver nano-islands for SERS detection',
    journalMeta: 'Chemical Engineering Journal, 523, 168060 (SCI)',
    doi: '10.1016/j.cej.2025.168060',
    authors:
      'Chia-Hsien Lin, Yun-Chu Chen, Kuan-Syun Wang, Ding-Jia Yueh, Shih-Hsien Yeh, Jeng-Shiung Chen, Yung-Hsin Cheng, Yuh-Lin Wang, Ting-Yu Liu',
  },
  {
    year: 2025,
    title:
      'Hybrid metal-organic frameworks decorated with gold nanoparticles for EC-SERS detection of uremic toxins',
    journalMeta: 'Journal of Industrial and Engineering Chemistry, 156 (SCI) (Co-first author)',
    doi: '10.1016/j.jiec.2025.08.043',
    authors:
      'Ruey-Shin Juang, Kuan-Syun Wang, Guang-Zhi Peng, Yun-Chu Chen, Jeng-Shiung Chen, Ming-Chien Yang, Cheng Chia Lee, Cheng-Cheung Chen, Ting-Yu Liu',
  },
  {
    year: 2025,
    title:
      'Conductive polymer–reduced graphene oxide-coupled ferric oxide composite coatings for electromagnetic wave shielding',
    journalMeta: 'Progress in Organic Coatings, 200, 109078 (SCI)',
    doi: '10.1016/j.porgcoat.2025.109078',
    authors:
      'Po-Tuan Chen, Yu-Chun Lu, Kuan-Syun Wang, Chi-Ming Liu, Tung-Yuan Yung, Ren-Jei Chung, Ting-Yu Liu',
  },
  {
    year: 2025,
    title:
      'Development of asphaltene-derived hierarchically activated carbon and carbon-coated Li4Ti5O12 for high-performance lithium-ion capacitors',
    journalMeta: 'Journal of Energy Storage, 119, 116325 (SCI)',
    doi: '10.1016/j.est.2025.116325',
    authors:
      'Kuen-Chan Lee, Jen-Hsien Huang, Wei Kong Pang, Kuan-Syun Wang, Shih-Chieh Hsu, Huei Chu Weng, Ting-Yu Liu',
  },
  {
    year: 2025,
    title:
      'Eco-Friendly Hybrid Materials for Steel Protection Using a Water-Soluble Polyamic Acid as Chelating Agent',
    journalMeta: 'ACS Applied Polymer Materials, 7(10), 6513–6522 (SCI)',
    doi: '10.1021/acsapm.5c00989',
    authors:
      'Chung-Ta Hsieh, Ying-Chi Huang, Tsung-Yu Yu, Kuan-Syun Wang, Yu-Wei Cheng, Chien-Hsin Wu, Ru-Jong Jeng',
  },

  // 2024
  {
    year: 2024,
    title:
      'Simultaneous detection of SARS-CoV-2 S1 protein by using flexible electrochemical and Raman enhancing biochip',
    journalMeta: 'Biosensors and Bioelectronics, 249, 116021 (SCI) (Representative work)',
    doi: '10.1016/j.bios.2024.116021',
    authors:
      'Kuan-Syun Wang, Tsai-Yu Kuan, Yun-Chu Chen, Yu-Ju Chu, Jeng-Shiung Chen, Cheng-Cheung Chen*, Ting-Yu Liu*',
  },
  {
    year: 2024,
    title:
      'Construction of hierarchical flower-like BiVO4/Bi2WO6 microspheres with enhanced electrochemical performance for supercapacitors and lithium ion batteries',
    journalMeta: 'Journal of Energy Storage, 101, 113865 (SCI)',
    doi: '10.1016/j.est.2024.113865',
    authors:
      'Kuen-Chan Lee, Jen-Hsien Huang, Wei Kong Pang, Kuan-Syun Wang, Shih-Chieh Hsu, Huei Chu Weng, Ting-Yu Liu',
  },
  {
    year: 2024,
    title:
      'Functionalization of Graphene Nanosheets-3D Printing Resins for Improvement of Mechanical Properties and Thermal Conductivity',
    journalMeta: 'ACS Applied Polymer Materials, 6, 11549–11556 (SCI)',
    doi: '10.1021/acsapm.4c02181',
    authors:
      'Kuan-Syun Wang, Yao-Sheng Zhang, Wei-Han Lo, Chin-Ching Lin, Cheng-Chen Chen, Jen-Hung Fang, Ting-Yu Liu',
  },
  {
    year: 2024,
    title:
      'Electrochemically deposited Au nano-island on laser-scribed graphene substrates as EC-SERS biochips for uremic toxins detection',
    journalMeta:
      'Journal of the Taiwan Institute of Chemical Engineers, 163, 105657 (SCI) (Co-first author)',
    doi: '10.1016/j.jtice.2024.105657',
    authors:
      'Ruey-Shin Juang, Kuan-Syun Wang, Yun-Chu Chen, Yu-Ju Chu, Ying-Jun Lin, Shou-Hsuan Liu*, Ding-Zheng Lin*, Ting-Yu Liu*',
  },
  {
    year: 2024,
    title:
      'Crystal structure-controlled synthesis of NiMoO4/NiO hierarchical microspheres for high-performance supercapacitors and photocatalysts',
    journalMeta: 'Journal of Energy Storage, 97, 112639 (SCI)',
    doi: '10.1016/j.est.2024.112639',
    authors:
      'Kuen-Chan Lee, Jen-Hsien Huang, Yen-Ju Wu, Kuan-Syun Wang, Er-Chieh Cho*, Shih-Chieh Hsu*, Ting-Yu Liu*',
  },
  {
    year: 2024,
    title:
      'Electrochemical polymerization of PEDOT:PSS with graphene oxide and silver nanoparticles for antibacterial coating and SERS detection',
    journalMeta: 'Surface & Coatings Technology, 485, 130889 (SCI)',
    doi: '10.1016/j.surfcoat.2024.130889',
    authors:
      'Kuan-Syun Wang, Hsiang-Ting Lan, Chun-Hao Wu, Yun-Chu Chen, Ying-Jun Lin, Ting-Jia Sung, Jeng-Shiung Chen, Yu-Wei Cheng*, Ren-Jei Chung*, Ting-Yu Liu*',
  },
  {
    year: 2024,
    title:
      'Thiol-functionalized mesoporous silica-embedded AuNPs with highly sensitive substrates for surface-enhanced Raman scattering detection',
    journalMeta: 'Surface & Coatings Technology, 483, 130814 (SCI)',
    doi: '10.1016/j.surfcoat.2024.130814',
    authors:
      'Kuan-Syun Wang, Hsuan-Ting Lin, Yu-Jie Wen, Li-Ying Huang, Ming-Chien Yang, Ting-Yu Liu*',
  },
  {
    year: 2024,
    title:
      'Preparation of Amphiphilic Ag-Polyethylenimine Dendritic Polymer Nanocapsules for Surface-Enhanced Raman Scattering Detection',
    journalMeta: 'ACS Applied Polymer Materials, 6, 3222 (SCI) [Cover Image]',
    doi: '10.1021/acsapm.3c02978',
    authors:
      'Qi-Yang Xu, Gong-De Lin, Kuan-Syun Wang, Ying-Chi Huang, Yu-Xuan Huang, Chen-Yang Lin, Chien-Hsin Wu*, Ru-Jong Jeng*, Ting-Yu Liu*',
  },
  {
    year: 2024,
    title:
      'Electric field-stimulated Raman scattering enhancing biochips fabricated by Au nano-islands deposited on laser-scribed 3D graphene for uremic toxins detection',
    journalMeta:
      'Journal of the Taiwan Institute of Chemical Engineers, 154, 105115 (SCI)',
    doi: '10.1016/j.jtice.2023.105115',
    authors:
      'Ruey-Shin Juang, Kuan-Syun Wang, Tsai-Yu Kuan, Yu-Ju Chu, Ru-Jong Jeng, Andri Hardiansyah*, Shou-Hsuan Liu*, Ting-Yu Liu*',
  },

  // 2023
  {
    year: 2023,
    title:
      'Synthesis of dendritic urethane acrylates for fabricating a robust honeycomb-like structure acting for SERS detection',
    journalMeta: 'Progress in Organic Coatings, 184, 107840 (SCI)',
    doi: '10.1016/j.porgcoat.2023.107840',
    authors:
      'Kuan-Syun Wang, Yu-Wei Cheng, Han-Yu Lin, Min-Hao Chen, Shih-Chieh Yeh, Ying-Chi Huang, Chien-Hsin Wu*, Ru-Jong Jeng*, Ting-Yu Liu*',
  },
  {
    year: 2023,
    title:
      'Reproducible SERS substrates manipulated by interparticle spacing and particle diameter of gold nano-island array using in-situ thermal evaporation',
    journalMeta: 'Spectrochimica Acta Part A, 303, 123190 (SCI)',
    doi: '10.1016/j.saa.2023.123190',
    authors:
      'Ming-Chien Yang, Ting-Yin Chien, Yu-Wei Cheng*, Chien-Kuo Hsieh, Wei-Lin Syu, Kuan-Syun Wang, Yun-Chu Chen, Jeng-Shiung Chen, Cheng-Cheung Chen*, Ting-Yu Liu*',
  },
  {
    year: 2023,
    title:
      'Surface Modification of Li3VO4 with PEDOT:PSS Conductive Polymer as an Anode Material for Li-Ion Capacitors',
    journalMeta: 'Polymers, 15, 2502 (SCI)',
    doi: '10.3390/polym15112502',
    authors:
      'Shih-Chieh Hsu, Kuan-Syun Wang, Yan-Ting Lin, Jen-Hsien Huang, Nian-Jheng Wu, Jia-Lin Kang*, Huei-Chu Weng*, Ting-Yu Liu*',
  },
  {
    year: 2023,
    title:
      'Thiol-End-Group Dendrons Decorated with Gold Nanoparticles Immobilized on Amino-Functionalized Graphene Oxide for SERS Detection',
    journalMeta: 'ACS Applied Polymer Materials, 5, 1765 (SCI) [Cover Image]',
    doi: '10.1021/acsapm.2c01871',
    authors:
      'Kuan-Syun Wang, Chien-Hsin Wu, Chi-Hsien Huang, Yu-Wei Cheng*, Ru-Jong Jeng*, Ting-Yu Liu*',
  },
  {
    year: 2023,
    title:
      'Flexible PDMS-Based SERS Substrates Replicated from Beetle Wings for Water Pollutant Detection',
    journalMeta: 'Polymers, 15, 191 (SCI)',
    doi: '10.3390/polym15010191',
    authors:
      'Chen-Hsin Lu, Ming-Ren Cheng, Sheng Chen, Wei-Lin Syu, Ming-Yen Chien, Kuan-Syun Wang, Jeng-Shiung Chen, Po-Han Lee*, Ting-Yu Liu*',
  },

  // 2022
  {
    year: 2022,
    title:
      'Reduced Graphene Oxide Nanosheets Decorated with Core-Shell of Fe3O4-Au Nanoparticles for Rapid SERS Detection and Hyperthermia Treatment of Bacteria',
    journalMeta: 'Spectrochimica Acta Part A, 281, 121578 (SCI)',
    doi: '10.1016/j.saa.2022.121578',
    authors:
      'Ming-Chien Yang, Andri Hardiansyah, Yu-Wei Cheng*, Hung-Liang Liao, Kuan-Syun Wang, Ahmad Randy, Christian Harito, Jeng-Shiung Chen, Ru-Jong Jeng*, Ting-Yu Liu*',
  },
  {
    year: 2022,
    title:
      'Intelligent and thermo-responsive Au-pluronic F127 nanocapsules for Raman-enhancing detection of biomolecules',
    journalMeta: 'Spectrochimica Acta Part A, 279, 121475 (SCI)',
    doi: '10.1016/j.saa.2022.121475',
    authors:
      'Ruey-Shin Juang, Kuan-Syun Wang, Yu-Wei Cheng, Wei-En Wu, Yu-Hsuan Lin, Ru-Jong Jeng, Li-Ying Huang, Ming-Chien Yang*, Shou-Hsuan Liu*, Ting-Yu Liu*',
  },
  {
    year: 2022,
    title:
      'Fabrication of in situ magnetic capturing and Raman enhancing nanoplatelets for detection of bacteria and biomolecules',
    journalMeta: 'Colloids and Surfaces A, 648, 129189 (SCI)',
    doi: '10.1016/j.colsurfa.2022.129189',
    authors:
      'Ruey-Shin Juang, Wei-Ting Chen, Yu-Wei Cheng*, Kuan-Syun Wang, Ru-Jong Jeng, Zi-Ling Zeng, Shou-Hsuan Liu*, Ting-Yu Liu*',
  },
  {
    year: 2022,
    title:
      'Novel Strategy for Flexible and Super-Hydrophobic SERS Substrate Fabricated by Deposited Gold Nanoislands on Organic Semiconductor Nanostructures for Bio-Detection',
    journalMeta: 'Surface & Coatings Technology, 435, 128251 (SCI)',
    doi: '10.1016/j.surfcoat.2022.128251',
    authors:
      'Kuan-Syun Wang, Zi-Ling Tseng, Chih-Yi Liu, Tsai-Yu Kuan, Ru-Jong Jeng, Ming-Chien Yang*, Yuh-Lin Wang*, Ting-Yu Liu*',
  },
  {
    year: 2022,
    title:
      'Thermoresponsive SERS Nanocapsules Constructed by Linear-Dendritic Poly(Urea/Malonamide) for Tunable Biomolecule Detection',
    journalMeta: 'ACS Applied Polymer Materials, 4, 240 (SCI) [Cover Image]',
    doi: '10.1021/acsapm.1c01226',
    authors:
      'Yu-Wei Cheng, Wen-Hao Chuang, Kuan-Syun Wang, Wen-Chi Tseng, Wen-Yen Chiu, Chien-Hsin Wu*, Ting-Yu Liu*, Ru-Jong Jeng*',
  },

  // 2020
  {
    year: 2020,
    title:
      'Silver nanoparticles embedded on mesoporous-silica modified reduced graphene-oxide nanosheets for SERS detection of uremic toxins and parathyroid hormone',
    journalMeta: 'Applied Surface Science, 521, 146372 (SCI)',
    doi: '10.1016/j.apsusc.2020.146372',
    authors:
      'Ruey-Shin Juang, Yu-Wei Cheng*, Wan-Tzu Chen, Kuan-Syun Wang, Chun-Chieh Fu, Shou-Hsuan Liu, Ru-Jong Jeng, Cheng-Cheung Chen, Ming-Chien Yang*, Ting-Yu Liu*',
  },

  // 2019
  {
    year: 2019,
    title:
      'Synthesis and properties of cyclopentyl cardo-type polyimides based on dicyclopentadiene',
    journalMeta: 'Polymers, 11(12), 2029 (SCI)',
    doi: '10.3390/polym11122029',
    authors:
      'Shih-Chieh Yeh, Jen-Yu Lee, Chung-Ta Hsieh, Ya-Chin Huang, Kuan-Syun Wang, Chien-Hsin Wu*, Chien-Chieh Hu*, Shu-Chen Chiang, Ru-Jong Jeng*',
  },
  {
    year: 2019,
    title:
      'Floating SERS substrates of silver nanoparticles-graphene based nanosheets for rapid detection of biomolecules and clinical uremic toxins',
    journalMeta:
      'Colloids and Surfaces A, 576, 36 (SCI) (Co-first author) (Cover Image)',
    doi: '10.1016/j.colsurfa.2019.05.042',
    authors:
      'Ruey-Shin Juang, Kuan-Syun Wang, Yu-Wei Cheng, Chun-Chieh Fu, Wan-Tzu Chen, Chi-Ming Liu, Chu-Chun Chien, Ru-Jong Jeng, Cheng-Cheung Chen, Ting-Yu Liu*',
  },

  // 2018
  {
    year: 2018,
    title:
      'Highly sensitive and reproducible SERS substrates of bilayer Au and Ag nano-island arrays by thermal evaporation deposition',
    journalMeta: 'Surface & Coatings Technology, 350, 823–830 (SCI)',
    doi: '10.1016/j.surfcoat.2018.04.043',
    authors:
      'Wei-Lin Syu, Yu-Hsuan Lin, Abhyuday Paliwal, Kuan-Syun Wang, Ting-Yu Liu*',
  },

  // 2017
  {
    year: 2017,
    title:
      'SERS Detection of Biomolecules by Highly Sensitive and Reproducible Raman Enhancing Nanoparticle Array',
    journalMeta: 'Nanoscale Research Letters, 12, 344 (SCI)',
    doi: '10.1186/s11671-017-2121-x',
    authors:
      'Tzu-Yi Chan, Ting-Yu Liu*, Kuan-Syun Wang, Kun-Tong Tsai, Zhi-Xin Chen, Yu-Chi Chang, Yi-Qun Tseng, Chih-Hao Wang, Juen-Kai Wang, Yuh-Lin Wang',
  },
  {
    year: 2017,
    title:
      'Magnetic and Thermal-Sensitive Poly(N-isopropylacrylamide)-based Microgels for Magnetically Triggered Controlled Release',
    journalMeta: 'JoVE - Journal of Visualized Experiments, 55648 (SCI)',
    doi: '10.3791/55648',
    authors:
      'Chih-Yu Kuo, Ting-Yu Liu*, Kuan-Syun Wang, Andri Hardiansyah, Yen-Ting Lin, Hsueh-Yung Chen, Wen-Yen Chiu',
  },

  // 2016
  {
    year: 2016,
    title:
      'Synthesis of PtNi Alloy Nanoparticles on Graphene-Based Polymer Nanohybrids for Electrocatalytic Oxidation of Methanol',
    journalMeta: 'Catalysts, 6, 201 (SCI)',
    doi: '10.3390/catal6120201',
    authors:
      'Tung-Yuan Yung, Ting-Yu Liu*, Kuan-Syun Wang, Che-Chun Liu, Shih-Hsuan Wang, Po-Tuan Chen, Chi-Yang Chao',
  },
  {
    year: 2016,
    title:
      'The Polar Solvent Effect of Transparent Conductive Films Composed of Graphene/PEDOT:PSS Nanohybrids',
    journalMeta: 'Surface & Coatings Technology, 303, 244–249 (SCI)',
    doi: '10.1016/j.surfcoat.2016.03.048',
    authors:
      'Che-Chun Liu, Ting-Yu Liu*, Kuan-Syun Wang, Hui-Ming Tsou, Shih-Hsuan Wang, Jung-San Chen',
  },

  // 2015
  {
    year: 2015,
    title:
      'Influence of Magnetic Nanoparticle Arrangement in the Ferrogels for Tunable Biomolecules Diffusion',
    journalMeta: 'RSC Advances, 5, 90098 (SCI)',
    doi: '10.1039/c5ra17306j',
    authors: 'Ting-Yu Liu*, Tzu-Yi Chan, Kuan-Syun Wang, Hui-Ming Tsou',
  },
  {
    year: 2015,
    title:
      'Fabrication of Gold Nanoparticles/Graphene-PDDA Nanohybrids for Bio-Detection by SERS Nanotechnology',
    journalMeta: 'Nanoscale Research Letters, 10, 397 (SCI)',
    doi: '10.1186/s11671-015-1101-2',
    authors:
      'Andreas H.H. Mevold, Weu-Wu Hsu, Andri Hardiansyah, Li-Ying Huang, Ming-Chien Yang*, Ting-Yu Liu*, Tzu-Yi Chan, Kuan-Syun Wang, Yu-An Su, Ru-Jong Jeng, Juen-Kai Wang, Yuh-Lin Wang',
  },
  {
    year: 2015,
    title:
      'Characterization of Au and Bimetallic PtAu Nanoparticles on PDDA-Graphene Sheets as Electrocatalysts for Formic Acid Oxidation',
    journalMeta: 'Nanoscale Research Letters, 10, 365 (SCI)',
    doi: '10.1186/s11671-015-1071-4',
    authors:
      'Tung-Yuan Yung, Ting-Yu Liu*, Li-Ying Huang, Kuan-Syun Wang, Huei-Ming Tzou, Po-Tuan Chen, Chi-Yang Chao, Ling-Kang Liu*',
  },
  {
    year: 2015,
    title:
      'Core-Shell Structure of Gold Nanoparticles with Inositol Hexaphosphate Nanohybrids for Label-Free and Rapid Detection by SERS Nanotechnology',
    journalMeta:
      'Journal of Nanomaterials, Article ID 857154 (SCI)',
    doi: '10.1155/2015/857154',
    authors:
      'Andreas H.H. Mevold, Jin-Yuan Liu, Li-Ying Huang, Hung-Liang Liao, Ming-Chien Yang*, Tzu-Yi Chan, Kuan-Syun Wang, Juen-Kai Wang, Yuh-Lin Wang, Ting-Yu Liu*',
  },

  // 2014
  {
    year: 2014,
    title:
      'Synthesis and Characterizations of Ni-NiO Nanoparticles on PDDA-Modified Graphene for Oxygen Reduction Reaction',
    journalMeta: 'Nanoscale Research Letters, 9, 444 (SCI)',
    doi: '10.1186/1556-276x-9-444',
    authors:
      'Tung-Yuan Yung, Li-Ying Huang, Tzu-Yi Chan, Kuan-Syun Wang, Ting-Yu Liu*, Po-Tuan Chen, Chi-Yang Chao, Ling-Kang Liu*',
  },
]
