// Strips files the Sites uploader refuses (hidden files and source maps)
// from the build output, so `deploy.json` can point straight at dist/.
// Also writes a 404.html and one static index.html per route so that direct
// links (and crawlers) get HTTP 200 with the right title and description,
// instead of relying on the 404 fallback.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.startsWith('.') || name.endsWith('.map')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) clean(path)
  }
}

const dist = new URL('../dist', import.meta.url).pathname
clean(dist)

const template = existsSync(`${dist}/index.html`) ? readFileSync(`${dist}/index.html`, 'utf8') : ''

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function setMeta(html, title, description) {
  let out = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`)
  if (description) {
    out = out.replace(
      /<meta name="description" content="[^"]*" \/>/i,
      `<meta name="description" content="${esc(description)}" />`,
    )
  }
  return out
}

if (existsSync(`${dist}/index.html`)) copyFileSync(`${dist}/index.html`, `${dist}/404.html`)

// Collect blog posts (written by build-blog.mjs into public/ then copied to dist/).
let posts = []
for (const candidate of [`${dist}/blog/posts.json`, new URL('../public/blog/posts.json', import.meta.url).pathname]) {
  if (existsSync(candidate)) {
    try {
      posts = JSON.parse(readFileSync(candidate, 'utf8'))
      break
    } catch {
      // ignore
    }
  }
}

const projects = [
  { slug: 'nhs-provider-atlas', title: 'NHS Provider Atlas', summary: 'One database for every NHS provider in England, plus national statistics, in a React dashboard and a read-only FastAPI service.' },
  { slug: 'property-data-platform', title: 'Property Data Platform', summary: 'A UK property data pipeline: collector, SQLite price history, analysis, FastAPI service and a five-screen React dashboard.' },
  { slug: 'tesco-reduced-to-clear', title: 'Tesco Reduced to Clear', summary: 'A read-only price history and clearance tracker for one Tesco store, with a daily scan and a static browser page.' },
  { slug: 'mango-city', title: 'Mango City', summary: 'A multiplayer landlord tycoon in the browser: real London venues, share slices, rent from daily footfall and a daily world tick.' },
  { slug: 'freight-baron', title: 'Freight Baron', summary: 'An idle transport tycoon in the browser. Link towns, buy vehicles, research upgrades and go public.' },
]

const routes = []
routes.push({ path: 'about', title: 'About · Dirty Mangotini', description: 'I am Mango, a developer who works across the whole path from a public data source to a page someone can use.' })
routes.push({ path: 'blog', title: 'Dev log · Dirty Mangotini', description: 'Dev logs from building Mango\'s projects and each release. Every item links to its source.' })
for (const p of posts) {
  routes.push({ path: `blog/${p.slug}`, title: `${p.title} · Dirty Mangotini`, description: p.dek || '' })
}
for (const proj of projects) {
  routes.push({ path: `work/${proj.slug}`, title: `${proj.title} · Dirty Mangotini`, description: proj.summary })
}

for (const r of routes) {
  const dir = join(dist, ...r.path.split('/'))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), setMeta(template, r.title, r.description))
}

console.log(`postbuild: wrote 404.html and ${routes.length} route entry points`)
