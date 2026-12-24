import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { bundled, sortNewest, type Post } from '../data/blog'
import { projects, site } from '../data/site'

// The Worker in front of the static site: API, RSS, sitemap and per-URL
// share-card tags. Everything else falls through to the built assets.
type Env = { ASSETS: Fetcher }

const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }))

// The daily workflow commits public/blog/posts.json to this public repository.
// Reading it at request time makes a new post live without a new site deploy.
const POSTS_URL = 'https://raw.githubusercontent.com/dirtymangotini-byte/mango-portfolio/main/public/blog/posts.json'

async function getPosts(): Promise<{ posts: Post[]; source: 'github' | 'bundled' }> {
  try {
    const res = await fetch(POSTS_URL, {
      headers: { accept: 'application/json', 'user-agent': 'MangoPortfolioWorker/1.0' },
      cf: { cacheTtl: 300, cacheEverything: true },
    } as RequestInit)
    if (res.ok) {
      const data = (await res.json()) as unknown
      if (Array.isArray(data) && data.length && data.every((p) => p && typeof p === 'object' && typeof (p as Post).date === 'string' && typeof (p as Post).title === 'string')) {
        return { posts: sortNewest(data as Post[]), source: 'github' }
      }
    }
  } catch {
    // fall back to the posts bundled at build time
  }
  return { posts: sortNewest(bundled), source: 'bundled' }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
const rfc822 = (ymd: string) => new Date(`${ymd}T08:00:00Z`).toUTCString()

app.get('/api/health', (c) => c.json({ ok: true }))

app.get('/api/posts', async (c) => {
  const { posts, source } = await getPosts()
  return c.json({ posts, source }, 200, { 'cache-control': 'public, max-age=300' })
})

app.get('/rss.xml', async (c) => {
  const origin = new URL(c.req.url).origin
  const { posts } = await getPosts()
  const items = posts.slice(0, 30)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>${esc(site.name)} — Daily blog</title>
<link>${origin}/blog</link>
<description>${esc('Daily notes on AI and app updates from ' + site.name + '. Every item links to its source.')}</description>
<language>en-gb</language>
<atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml"/>
${items
  .map((p) => {
    const details = p.sections.flatMap((s) => s.items.map((i) => `${i.title}${i.text ? ` — ${i.text}` : ''} (${i.url})`)).join(' ')
    return `<item>
<title>${esc(p.title)}</title>
<link>${origin}/blog/${esc(p.slug)}</link>
<guid isPermaLink="true">${origin}/blog/${esc(p.slug)}</guid>
<pubDate>${rfc822(p.date)}</pubDate>
<dc:creator>${esc(site.name)}</dc:creator>
<category>${esc(p.kind)}</category>
<description>${esc(`${p.dek}${details ? ` ${details}` : ''}`)}</description>
</item>`
  })
  .join('\n')}
</channel>
</rss>`
  return c.body(xml, 200, { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=600' })
})

app.get('/sitemap.xml', async (c) => {
  const origin = new URL(c.req.url).origin
  const { posts } = await getPosts()
  const latest = posts[0]?.date
  const urls: [string, string?][] = [
    ['/', latest],
    ['/about'],
    ['/blog', latest],
    ...posts.map((p): [string, string] => [`/blog/${p.slug}`, p.date]),
    ...projects.map((p): [string] => [`/work/${p.slug}`]),
  ]
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, mod]) => `<url><loc>${origin}${path}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`
  return c.body(xml, 200, { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' })
})

app.get('/robots.txt', (c) => c.text(`User-agent: *\nAllow: /\nSitemap: ${new URL(c.req.url).origin}/sitemap.xml\n`))

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

// Serve the built SPA. For blog post URLs, rewrite the title and description
// so crawlers and link previews see the post without running JavaScript.
app.all('*', async (c) => {
  const res = await c.env.ASSETS.fetch(c.req.raw)
  const type = res.headers.get('content-type') || ''
  if (c.req.method !== 'GET' || !type.includes('text/html')) return res

  const url = new URL(c.req.url)
  const match = url.pathname.match(/^\/blog\/([^/]+)\/?$/)
  const post = match ? bundled.find((p) => p.slug === match[1]) : undefined
  if (!post) return res

  const title = `${post.title} · ${site.name}`
  const html = (await res.text())
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"/i, `<meta name="description" content="${esc(post.dek)}"`)
    .replace(/<meta property="og:title" content="[^"]*"/i, `<meta property="og:title" content="${esc(post.title)}"`)
    .replace(/<meta property="og:description" content="[^"]*"/i, `<meta property="og:description" content="${esc(post.dek)}"`)
  return new Response(html, { status: res.status, headers: res.headers })
})

export default app
