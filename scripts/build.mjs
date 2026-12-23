import * as esbuild from 'esbuild'
import { rimraf } from 'rimraf'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import stylePlugin from 'esbuild-style-plugin'
import autoprefixer from 'autoprefixer'
import tailwindcss from 'tailwindcss'
import { PAGES, SITE } from './pages.mjs'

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
/* One HTML file per page, so every URL works on reload and can be     */
/* indexed and shared with its own title, description and preview.     */
/* ------------------------------------------------------------------ */

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function pageHead(page) {
  const url = `${SITE_URL}${page.path === '/' ? '/' : `${page.path}/`}`
  const description = `${page.description.zh} ${page.description.en}`
  const image = `${SITE_URL}/${SITE.image.file}`
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="zh-Hant" href="${url}?lang=zh" />`,
    `<link rel="alternate" hreflang="en" href="${url}?lang=en" />`,
    `<link rel="alternate" hreflang="x-default" href="${url}" />`,
    `<link rel="icon" href="${BASE}/favicon.png" type="image/png" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="KSWang Lab" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="${SITE.image.width}" />`,
    `<meta property="og:image:height" content="${SITE.image.height}" />`,
    `<meta property="og:image:alt" content="${esc(SITE.image.alt)}" />`,
    `<meta property="og:locale" content="zh_TW" />`,
    `<meta property="og:locale:alternate" content="en_US" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ]
  if (page.path === '/') {
    tags.push(`<script type="application/ld+json">${JSON.stringify(SITE.structuredData(SITE_URL))}</script>`)
  }
  return tags.join('\n    ')
}

async function writePages() {
  const template = await readFile('index.html', 'utf8')
  const render = (page) =>
    template
      .replace('<!--PAGE_HEAD-->', pageHead(page))
      .replaceAll('%BASE%', BASE)
      .replace('<!--NOSCRIPT-->', `<noscript><h1>${esc(page.title)}</h1><p>${esc(page.description.zh)}</p><p>${esc(page.description.en)}</p></noscript>`)

  for (const page of PAGES) {
    const dir = page.path === '/' ? 'dist' : `dist${page.path}`
    await mkdir(dir, { recursive: true })
    await writeFile(`${dir}/index.html`, render(page))
  }
  // Unknown paths: GitHub Pages serves 404.html, and the app sends the visitor to the home page
  await writeFile('dist/404.html', render(PAGES[0]))

  const today = new Date().toISOString().slice(0, 10)
  const urls = PAGES.map(
    (p) => `  <url><loc>${SITE_URL}${p.path === '/' ? '/' : `${p.path}/`}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`,
  )
  await writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  )
  // Only read by search engines at a domain's root, i.e. once the site has its own domain
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

  await copyFile(`src/assets/${SITE.image.file}`, `dist/${SITE.image.file}`)
  await copyFile('src/assets/favicon.png', 'dist/favicon.png')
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
