/**
 * Search and share information for each page: the title and description that Google, LINE,
 * Facebook and LinkedIn show. Edit the text here; scripts/build.mjs writes it into each page.
 */

export const SITE = {
  /** Published address. With a custom domain: origin 'https://your-domain', base '' */
  origin: 'https://kswang6.github.io',
  base: '/kswang-lab',
  /** Share preview image (1200 × 630), made by scripts/gen_og_image.py */
  image: {
    file: 'og-image.png',
    width: 1200,
    height: 630,
    alt: 'KSWang Lab — SERS and electrochemical sensing, nanomaterials and polymer interfaces',
  },
  /** Structured data on the home page, so search engines know who the lab is */
  structuredData: (url) => ({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Kuan-Syun Wang',
    alternateName: '王冠勛',
    jobTitle: 'Adjunct Assistant Professor',
    url,
    image: `${url}/og-image.png`,
    email: 'mailto:kuansyunwang@gmail.com',
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'Ming Chi University of Technology',
      alternateName: '明志科技大學',
      department: { '@type': 'Organization', name: 'Department of Materials Engineering' },
    },
    knowsAbout: [
      'Surface-enhanced Raman scattering (SERS)',
      'Electrochemical sensing',
      'Molecularly imprinted polymers',
      'MXene',
      'Covalent organic frameworks',
      'Solid-state lithium batteries',
      'Nanomaterials',
    ],
    sameAs: ['https://scholar.google.com.tw/citations?user=h_dKk_8AAAAJ'],
  }),
}

/**
 * Every page of the site, each written once in Chinese (/research/) and once in English
 * (/en/research/). The first entry is the home page. `stats` comes from src/data/stats.ts.
 * `noindex: true` keeps a page out of search engines and sitemap.xml.
 */
export const pages = (stats) => [
  {
    path: '/',
    priority: '1.0',
    title: { zh: 'KSWang Lab · SERS 光電感測、奈米材料與高分子界面', en: 'KSWang Lab · SERS, Nanomaterials & Polymer Interfaces' },
    description: {
      zh: '明志科技大學材料工程系 王冠勛博士實驗室：SERS 與電化學感測、奈米材料與高分子–生醫界面，並發展分子拓印、MXene 與 COF 電化學界面材料。',
      en: 'Dr. Kuan-Syun Wang’s lab at Ming Chi University of Technology: SERS and electrochemical sensing, nanomaterials and polymer biointerfaces, and MIP, MXene and COF electrochemical interface materials.',
    },
  },
  {
    path: '/research',
    priority: '0.9',
    title: { zh: '研究 · KSWang Lab', en: 'Research · KSWang Lab' },
    description: {
      zh: '三個未來研究主軸（MXene@MIP 感測、COF-MIP 光電化學晶片、COF 固態電解質）與五個研究領域。',
      en: 'Three future research thrusts (MXene@MIP sensing, COF-MIP photoelectrochemical chips, COF solid electrolytes) and five research areas.',
    },
  },
  {
    path: '/people',
    priority: '0.8',
    title: { zh: '成員 · KSWang Lab', en: 'People · KSWang Lab' },
    description: {
      zh: '主持人王冠勛博士的學經歷、研究興趣與獲獎，以及實驗室成員與招募資訊。',
      en: 'Dr. Kuan-Syun Wang’s education, research interests and honors, plus lab members and open positions.',
    },
  },
  {
    path: '/publications',
    priority: '0.8',
    title: { zh: '發表 · KSWang Lab', en: 'Publications · KSWang Lab' },
    description: {
      zh: `王冠勛博士參與發表的 ${stats.papers} 篇 SCI 期刊論文（h-index ${stats.hIndex}）、${stats.patents} 項中華民國專利、研討會論文與獲獎，可依主題與作者角色篩選。`,
      en: `Dr. Wang’s ${stats.papers} SCI journal papers (h-index ${stats.hIndex}), ${stats.patents} Taiwan patents, conference papers and honors, searchable by topic and author role.`,
    },
  },
  {
    path: '/join/undergrad',
    priority: '0.9',
    title: { zh: '大學部專題生招募 · KSWang Lab', en: 'Undergraduate Projects · KSWang Lab' },
    description: {
      zh: '大學部專題生招募：適合誰、加入流程、開放題目、前四週安排與聯絡方式。',
      en: 'Undergraduate research projects: who they suit, how to join, open topics, your first four weeks and how to reach us.',
    },
  },
  {
    path: '/join/graduate',
    priority: '0.9',
    title: { zh: '碩博士班招募 · KSWang Lab', en: 'Master’s & PhD · KSWang Lab' },
    description: {
      zh: '碩士／博士班研究生招募：申請兩步驟、開放題目、入門安排與常見問題。',
      en: 'Master’s and PhD positions: how to apply, open topics, your first weeks and FAQ.',
    },
  },
  {
    path: '/industry',
    priority: '0.8',
    title: { zh: '產學合作 · KSWang Lab', en: 'Industry Collaboration · KSWang Lab' },
    description: {
      zh: '產學合作：SERS／電化學快篩晶片、檢測基板、功能性塗層與儲能材料，以及合作方式與洽詢流程。',
      en: 'Industry collaboration: SERS/electrochemical test chips, sensing substrates, functional coatings and energy materials, plus ways to work together.',
    },
  },
  {
    path: '/news',
    priority: '0.6',
    title: { zh: '最新消息 · KSWang Lab', en: 'News · KSWang Lab' },
    description: {
      zh: '實驗室招生與研究消息，以及王冠勛博士參與的論文、專利與獲獎。',
      en: 'Recruiting and research news from the lab, and papers, patents and awards involving Dr. Wang.',
    },
  },
  {
    path: '/contact',
    priority: '0.5',
    title: { zh: '聯絡 · KSWang Lab', en: 'Contact · KSWang Lab' },
    description: {
      zh: '聯絡明志科技大學材料工程系王冠勛博士：專題、研究所、產學合作與學術合作都歡迎來信。',
      en: 'Contact Dr. Kuan-Syun Wang at Ming Chi University of Technology about student projects, graduate study, industry or research collaboration.',
    },
  },
  {
    path: '/privacy',
    priority: '0.2',
    title: { zh: '隱私與網站說明 · KSWang Lab', en: 'Privacy & Site Information · KSWang Lab' },
    description: {
      zh: '本站不使用 cookie 或訪客追蹤。說明網站會存什麼、寄信資料的用途、無障礙與圖片使用方式。',
      en: 'No cookies or visitor tracking. What this site stores, how email is used, accessibility and use of pictures.',
    },
  },
  {
    path: '/search',
    noindex: true,
    title: { zh: '搜尋 · KSWang Lab', en: 'Search · KSWang Lab' },
    description: {
      zh: '搜尋 KSWang Lab 網站：研究、論文、專利、學生題目與合作技術。',
      en: 'Search the KSWang Lab site: research, papers, patents, student topics and technologies.',
    },
  },
]

/** Served by GitHub Pages for any address that matches no file */
export const NOT_FOUND = {
  title: { zh: '找不到頁面 · KSWang Lab', en: 'Page not found · KSWang Lab' },
  description: { zh: '網址可能打錯了，或頁面已經移動。', en: 'The address may be mistyped, or the page may have moved.' },
}
