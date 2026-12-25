import * as esbuild from 'esbuild'
import { rimraf } from 'rimraf'
import { createHash } from 'node:crypto'
import { copyFile, cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import stylePlugin from 'esbuild-style-plugin'
import autoprefixer from 'autoprefixer'
import tailwindcss from 'tailwindcss'
import { NOT_FOUND, SITE, pages } from './pages.mjs'

const args = process.argv.slice(2)
const isProd = args[0] === '--production'

/**
 * Where the site lives. On GitHub Pages it sits in the /kswang-lab folder; the local dev server
 * serves it from the root. With a custom domain, set SITE.origin to it and SITE.base to ''.
 */
const BASE = isProd ? SITE.base : ''
const ORIGIN = isProd ? SITE.origin : 'http://localhost:8000'
const SITE_URL = ORIGIN + BASE

await rimraf('dist')
await checkFonts()

/** Paper, patent and h-index counts, from the same data the pages show */
async function loadStats() {
  const { outputFiles } = await esbuild.build({ entryPoints: ['src/data/stats.ts'], bundle: true, write: false, format: 'esm' })
  const { stats } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`)
  return stats
}
const PAGES = pages(await loadStats())

/**
 * @type {esbuild.BuildOptions}
 */
const esbuildOpts = {
  color: true,
  entryPoints: ['src/main.tsx'],
  outdir: 'dist',
  entryNames: '[name]',
  // Images go to dist/assets/ — deploy the whole dist/ folder, not only main.js and main.css
  assetNames: 'assets/[name]-[hash]',
  // Absolute asset URLs, so images also load on nested pages such as /join/graduate
  publicPath: `${BASE}/`,
  define: { __SITE_BASE__: JSON.stringify(BASE) },
  write: true,
  bundle: true,
  format: 'iife',
  sourcemap: isProd ? false : 'linked',
  minify: isProd,
  treeShaking: true,
  jsx: 'automatic',
  loader: {
    '.png': 'file',
    '.svg': 'file',
    '.jpg': 'file',
    '.mp4': 'file',
    '.woff2': 'file',
  },
  plugins: [
    stylePlugin({
      postcss: {
        plugins: [tailwindcss, autoprefixer],
      },
    }),
  ],
}

/* ------------------------------------------------------------------ */
/* One HTML file per page and language, so every URL works on reload   */
/* and can be indexed and shared with its own title and description.   */
/* ------------------------------------------------------------------ */

const LANGS = [
  { id: 'zh', prefix: '', html: 'zh-Hant', og: 'zh_TW' },
  { id: 'en', prefix: '/en', html: 'en', og: 'en_US' },
]

/** Browser tab, iPhone home screen, and Android home screen (through the manifest) */
const ICONS = [
  `<link rel="icon" href="${BASE}/favicon.png" type="image/png" />`,
  `<link rel="apple-touch-icon" href="${BASE}/icons/apple-touch-icon.png" />`,
  `<link rel="manifest" href="${BASE}/site.webmanifest" />`,
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Folder of a page inside the site: '/', '/research/', '/en/', '/en/research/' */
const folder = (page, lang) => `${lang.prefix}${page.path === '/' ? '' : page.path}/`

function pageHead(page, lang) {
  const url = SITE_URL + folder(page, lang)
  const title = page.title[lang.id]
  const description = page.description[lang.id]
  const image = `${SITE_URL}/${SITE.image.file}`
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    ...(page.noindex ? [`<meta name="robots" content="noindex, follow" />`] : []),
    `<link rel="canonical" href="${url}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l.html}" href="${SITE_URL}${folder(page, l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE_URL}${folder(page, LANGS[0])}" />`,
    ...ICONS,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="KSWang Lab" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="${SITE.image.width}" />`,
    `<meta property="og:image:height" content="${SITE.image.height}" />`,
    `<meta property="og:image:alt" content="${esc(SITE.image.alt)}" />`,
    `<meta property="og:locale" content="${lang.og}" />`,
    ...LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${l.og}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ]
  if (page.path === '/') {
    tags.push(`<script type="application/ld+json">${JSON.stringify(SITE.structuredData(SITE_URL))}</script>`)
  }
  return tags.join('\n    ')
}

/** Text set in characters the bundled Chinese font was not cut for falls back to the visitor's own font */
async function checkFonts() {
  const names = (await readdir('src', { recursive: true })).filter((f) => /\.tsx?$/.test(f)).map((f) => `src/${f}`)
  const text = (await Promise.all([...names, 'scripts/pages.mjs'].map((f) => readFile(f, 'utf8')))).join('')
  const have = new Set(await readFile('src/assets/fonts/characters.txt', 'utf8'))
  const missing = [...new Set(text)].filter((c) => c.codePointAt(0) >= 0x2e80 && !have.has(c))
  if (missing.length) console.warn(`\nNew characters are not in the site's font yet: ${missing.join('')}\nRun  python3 scripts/fonts.py  and build again.\n`)
}

/** Reloads the page after each change; local dev server only */
const LIVE_RELOAD = `<script>new EventSource('/esbuild').addEventListener('change', () => location.reload())</script>`

/**
 * Content security policy of the published pages: the browser runs and loads only this site's own
 * files. The inline script in index.html is allowed by its hash, counted here on every build.
 * To use an outside service (visitor statistics, a map), add its address to the matching line.
 */
function securityPolicy(template) {
  const inline = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    ([, code]) => `'sha256-${createHash('sha256').update(code.replace(/\r\n/g, '\n')).digest('base64')}'`,
  )
  const policy = [
    `default-src 'self'`,
    `script-src 'self' ${inline.join(' ')}`,
    `style-src 'self'`,
    `img-src 'self' data:`,
    `connect-src 'self'`,
    `object-src 'none'`,
    `base-uri 'none'`,
    `form-action 'none'`,
  ].join('; ')
  return `<meta http-equiv="Content-Security-Policy" content="${policy}" />`
}

async function writePages() {
  // Fetch the fonts together with the page, so text is not redrawn in another font
  const fonts = (await readdir('dist/assets')).filter((f) => f.endsWith('.woff2'))
  const preload = fonts.map((f) => `<link rel="preload" href="${BASE}/assets/${f}" as="font" type="font/woff2" crossorigin />`).join('\n    ')
  const source = await readFile('index.html', 'utf8')
  const template = source
    .replace('<!--SECURITY-->', isProd ? securityPolicy(source) : '')
    .replace('<!--LIVE_RELOAD-->', isProd ? '' : LIVE_RELOAD)
    .replace('<!--FONTS-->', preload)
  const render = (head, lang, noscript) =>
    template
      .replace('<!--PAGE_HEAD-->', head)
      .replaceAll('%BASE%', BASE)
      .replace('%LANG%', lang.html)
      .replace('<!--NOSCRIPT-->', `<noscript>${noscript}</noscript>`)

  for (const lang of LANGS) {
    for (const page of PAGES) {
      const dir = `dist${folder(page, lang)}`
      await mkdir(dir, { recursive: true })
      const noscript = `<h1>${esc(page.title[lang.id])}</h1><p>${esc(page.description[lang.id])}</p>`
      await writeFile(`${dir}index.html`, render(pageHead(page, lang), lang, noscript))
    }
  }

  // Unknown addresses: GitHub Pages serves 404.html and the app shows its "page not found" page.
  // One file covers both languages, so its texts carry both.
  const both = (v) => esc(`${v.zh} / ${v.en}`)
  const notFoundHead = [
    `<title>${both(NOT_FOUND.title)}</title>`,
    `<meta name="robots" content="noindex" />`,
    ...ICONS,
  ].join('\n    ')
  await writeFile(
    'dist/404.html',
    render(notFoundHead, LANGS[0], `<h1>${both(NOT_FOUND.title)}</h1><p>${both(NOT_FOUND.description)}</p><p><a href="${BASE}/">KSWang Lab</a></p>`),
  )

  const today = new Date().toISOString().slice(0, 10)
  const urls = LANGS.flatMap((lang) =>
    PAGES.filter((p) => !p.noindex).map(
      (p) => `  <url><loc>${SITE_URL}${folder(p, lang)}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`,
    ),
  )
  await writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  )
  // Only read by search engines at a domain's root, i.e. once the site has its own domain
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

  await copyFile(`src/assets/${SITE.image.file}`, `dist/${SITE.image.file}`)
  await copyFile('src/assets/favicon.png', 'dist/favicon.png')
  await cp('src/assets/icons', 'dist/icons', { recursive: true })
  await writeFile(
    'dist/site.webmanifest',
    JSON.stringify({
      name: 'KSWang Lab',
      short_name: 'KSWang Lab',
      start_url: `${BASE}/`,
      scope: `${BASE}/`,
      display: 'browser',
      background_color: '#f2f2f7',
      theme_color: '#f2f2f7',
      icons: [192, 512].map((n) => ({ src: `${BASE}/icons/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
    }),
  )
}

if (isProd) {
  await esbuild.build(esbuildOpts)
  await writePages()
} else {
  const ctx = await esbuild.context(esbuildOpts)
  await ctx.rebuild()
  await writePages()
  await ctx.watch()
  const { hosts, port } = await ctx.serve({ servedir: 'dist', fallback: 'dist/404.html', ...(process.env.PORT ? { port: Number(process.env.PORT) } : {}) })
  console.log(`Running on:`)
  hosts.forEach((host) => {
    console.log(`http://${host}:${port}`)
  })
}
