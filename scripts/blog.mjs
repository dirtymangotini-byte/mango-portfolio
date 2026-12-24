// Daily blog writer. No paid key is needed.
//
// It gathers real items for one UK date:
//   - App updates: GitHub Releases of Mango's repos.
//   - AI: recent items from public AI lab and publication RSS feeds.
// Then it writes content/posts/<date>.json. If nothing real is found, it writes
// a short, honest post that says so.
//
// Optional: set OPENAI_API_KEY (and optionally OPENAI_MODEL, OPENAI_BASE_URL)
// to have a model write a short intro and item summaries from the gathered
// items only. Without a key, the post uses the release notes and feed text.
//
// Usage: node scripts/blog.mjs [--date YYYY-MM-DD] [--force]
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { buildBlog } from './build-blog.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const postsDir = join(root, 'content', 'posts')
const OWNER = 'dirtymangotini-byte'

const APP_REPOS = [
  { repo: 'willow-period-tracker', app: 'Willow Period Tracker', live: 'https://github.com/dirtymangotini-byte/willow-period-tracker/releases' },
  { repo: 'story-forge-android', app: 'Story Forge', live: 'https://github.com/dirtymangotini-byte/story-forge-android/releases' },
  { repo: 'second-brain-android', app: 'Second Brain', live: 'https://github.com/dirtymangotini-byte/second-brain-android/releases' },
  { repo: 'mango-city', app: 'Mango City', live: 'https://dirtymangotini-byte.github.io/mango-city/' },
  { repo: 'nhs-provider-atlas', app: 'NHS Provider Atlas', live: 'https://dirtymangotini-byte.github.io/nhs-provider-atlas/' },
  { repo: 'tesco-reduced-to-clear', app: 'Tesco Reduced to Clear tracker', live: 'https://dirtymangotini-byte.github.io/tesco-reduced-to-clear/' },
]

const AI_FEEDS = [
  { source: 'OpenAI', url: 'https://openai.com/news/rss.xml' },
  { source: 'Google DeepMind', url: 'https://deepmind.google/blog/rss.xml' },
  { source: 'Google AI', url: 'https://blog.google/technology/ai/rss/' },
  { source: 'MIT Technology Review', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed/' },
  { source: 'Ars Technica', url: 'https://arstechnica.com/ai/feed/' },
  { source: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml' },
  { source: 'The Verge', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
]

const UA = 'MangoPortfolioBot/1.0 (+https://github.com/dirtymangotini-byte)'

function flag(name) {
  const i = process.argv.indexOf(name)
  return i >= 0 ? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true) : false
}
const force = Boolean(flag('--force'))

function ukDate(date = new Date()) {
  // en-CA gives YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
function ukTime(iso) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso))
}
function addDays(ymd, days) {
  const d = new Date(`${ymd}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
function longDate(ymd) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${ymd}T12:00:00Z`))
}

const target = typeof flag('--date') === 'string' ? flag('--date') : ukDate()
if (!/^\d{4}-\d{2}-\d{2}$/.test(target)) throw new Error(`Bad --date: ${target}`)
const outFile = join(postsDir, `${target}.json`)
if (existsSync(outFile) && !force) {
  console.log(`Post for ${target} already exists. Use --force to overwrite.`)
  process.exit(0)
}

// Look back to the day after the previous post (or 1 day) so a missed run still catches up.
const previousDates = existsSync(postsDir)
  ? readdirSync(postsDir).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n) && n < `${target}.json`).map((n) => n.slice(0, 10)).sort()
  : []
const since = previousDates.length ? addDays(previousDates[previousDates.length - 1], 1) : addDays(target, -1)
const fromMs = Date.parse(`${since}T00:00:00Z`)
const toMs = Date.parse(`${addDays(target, 1)}T00:00:00Z`)

function clean(text, max = 260) {
  const s = String(text || '')
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;|&#8220;|&#8221;|&#34;/g, '"')
    .replace(/&#8217;|&#8216;/g, "'")
    .replace(/&#8211;/g, '-')
    .replace(/&#8212;/g, '-')
    .replace(/&#\d+;/g, '')
    .replace(/\*\*|__/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (s.length <= max) return s
  return s.slice(0, max).replace(/\s+\S*$/, '') + '…'
}

async function fetchText(url, headers = {}) {
  const res = await fetch(url, { headers: { 'user-agent': UA, ...headers } })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.text()
}

// Read the repo's CHANGELOG.md (when it has one) into { "1.8.0": [bullets] }.
async function getChangelog(repo) {
  const out = {}
  for (const branch of ['main', 'master']) {
    try {
      const md = await fetchText(`https://raw.githubusercontent.com/${OWNER}/${repo}/${branch}/CHANGELOG.md`)
      let version = ''
      for (const line of md.split(/\r?\n/)) {
        const h = line.match(/^##\s+v?([0-9][\w.-]*)/)
        if (h) {
          version = h[1]
          out[version] = []
          continue
        }
        const b = line.match(/^\s*[-*]\s+(.*)/)
        if (version && b) out[version].push(clean(b[1], 220))
      }
      return out
    } catch {
      // no changelog on this branch
    }
  }
  return out
}

async function getReleasesAtom(app, changelog) {
  // Fallback when the GitHub API rate limit is hit: the public releases Atom feed.
  const xml = await fetchText(`https://github.com/${OWNER}/${app.repo}/releases.atom`)
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) || []
  const items = []
  for (const entry of entries) {
    const tag = (entry.match(/<id>[^<]*\/([^/<]+)<\/id>/i) || [])[1]
    const title = clean((entry.match(/<title>([\s\S]*?)<\/title>/i) || [])[1], 200)
    const url = (entry.match(/<link[^>]*href="([^"]+)"/i) || [])[1]
    const updated = (entry.match(/<updated>([^<]+)<\/updated>/i) || [])[1]
    const rawContent = clean((entry.match(/<content[^>]*>([\s\S]*?)<\/content>/i) || [])[1], 20000)
    const content = clean(rawContent, 800)
    const ms = Date.parse(updated)
    if (!tag || tag === 'android-latest' || !url || Number.isNaN(ms) || ms < fromMs || ms >= toMs) continue
    const version = tag.replace(/^v/, '')
    const htmlBullets = rawContent.replace(/<\/li>/gi, '\n- ').replace(/<[^>]+>/g, '\n')
    const notes = changelog[version]?.length ? changelog[version] : releaseNotes(htmlBullets, title)
    items.push({
      app: app.app, repo: app.repo, tag, name: title || tag, published: new Date(ms).toISOString(),
      time: ukTime(new Date(ms).toISOString()), timeLabel: `updated ${ukTime(new Date(ms).toISOString())} UK time`, url, assets: [], notes: notes.slice(0, 5), summary: content,
    })
  }
  return items
}

async function getReleases() {
  const headers = { accept: 'application/vnd.github+json' }
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  const items = []
  for (const app of APP_REPOS) {
    try {
      const changelog = await getChangelog(app.repo)
      let raw = null
      try {
        raw = await fetchText(`https://api.github.com/repos/${OWNER}/${app.repo}/releases?per_page=20`, headers)
      } catch (error) {
        console.warn(`releases ${app.repo}: ${error.message}; trying releases.atom`)
        items.push(...(await getReleasesAtom(app, changelog)))
        continue
      }
      const releases = JSON.parse(raw)
      for (const r of releases) {
        if (r.draft || r.tag_name === 'android-latest') continue
        const ms = Date.parse(r.published_at)
        if (ms < fromMs || ms >= toMs) continue
        const version = r.tag_name.replace(/^v/, '')
        const notes = changelog[version] || []
        items.push({
          app: app.app,
          repo: app.repo,
          tag: r.tag_name,
          name: r.name || r.tag_name,
          published: r.published_at,
          time: ukTime(r.published_at),
          timeLabel: `${ukTime(r.published_at)} UK time`,
          url: r.html_url,
          assets: (r.assets || []).map((a) => a.name).filter(Boolean),
          notes: notes.length ? notes.slice(0, 5) : releaseNotes(r.body || '', r.name || r.tag_name),
          summary: clean(r.body || '', 600),
        })
      }
    } catch (error) {
      console.warn(`releases ${app.repo}: ${error.message}`)
    }
  }
  items.sort((a, b) => (a.published < b.published ? 1 : -1))
  return items.slice(0, 12)
}

// Take readable bullets from the "what is new" part of a release body, or fall back to its paragraphs.
function releaseNotes(body, title) {
  const lines = String(body || '').split(/\r?\n/)
  let start = lines.findIndex((l) => /^#{2,3}\s+what('s| is) new/i.test(l.trim()))
  const scope = start >= 0 ? lines.slice(start + 1) : lines
  const bullets = scope.filter((l) => /^[-*]\s+/.test(l.trim())).map((l) => clean(l.replace(/^\s*[-*]\s+/, ''), 220))
  const good = bullets.filter((b) => !/^(download|requirements|install|built from)/i.test(b))
  if (good.length) return good.slice(0, 5)
  const paras = String(body || '').split(/\n\s*\n/).map((p) => clean(p, 220)).filter(Boolean)
  return paras.slice(0, 2).filter((p) => p !== clean(title, 220) && !/^version /i.test(p))
}

function parseFeed(xml, source, feedUrl) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/(item|entry)>/gi) || []
  const items = []
  for (const block of blocks) {
    const pick = (tag) => {
      const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'))
      return m ? m[1] : ''
    }
    const rawLink = pick('link') || (block.match(/<link[^>]*href="([^"]+)"[^>]*\/?>/i) || [])[1] || ''
    const link = clean(rawLink, 500)
    const title = clean(pick('title'), 200)
    const dateRaw = pick('pubDate') || pick('published') || pick('updated') || pick('dc:date')
    const ms = Date.parse(dateRaw)
    if (!title || !link || Number.isNaN(ms)) continue
    if (ms < fromMs || ms >= toMs) continue
    const desc = pick('description') || pick('summary') || pick('content:encoded') || pick('content')
    items.push({ title, url: link, source, feedUrl, published: new Date(ms).toISOString(), date: ukDate(new Date(ms)), excerpt: clean(desc, 200) })
  }
  return items
}

async function getAiItems() {
  const seen = new Set()
  const items = []
  for (const feed of AI_FEEDS) {
    try {
      const xml = await fetchText(feed.url, { accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' })
      for (const item of parseFeed(xml, feed.source, feed.url)) {
        const key = item.url.replace(/[?#].*$/, '')
        if (seen.has(key)) continue
        seen.add(key)
        items.push(item)
      }
    } catch (error) {
      console.warn(`feed ${feed.source}: ${error.message}`)
    }
  }
  items.sort((a, b) => (a.published < b.published ? 1 : -1))
  return items.slice(0, 6)
}

// Optional model pass: rewrite the intro and add one plain summary line per item,
// using only the gathered text. The source lists stay unchanged either way.
async function modelPolish(post, updates, ai) {
  const key = process.env.OPENAI_API_KEY
  if (!key) return post
  const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '')
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
  const facts = { date: target, releases: updates, ai: ai.map(({ title, url, source, date, excerpt }) => ({ title, url, source, date, excerpt })) }
  const prompt = [
    'You write a short daily blog post for a developer portfolio. Use ONLY the JSON facts below.',
    'Do not invent facts, numbers, quotes or opinions about the items. No markdown links.',
    'Return strict JSON: {"title": string, "dek": string, "intro": string, "updates": [{"url": string, "note": string}], "ai": [{"url": string, "note": string}]}.',
    'Title max 70 chars. Dek max 140 chars. Intro max 320 chars. Each note max 180 chars, plain and factual.',
    JSON.stringify(facts),
  ].join('\n')
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, temperature: 0.2, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] }),
    })
    if (!res.ok) throw new Error(`${res.status}`)
    const data = await res.json()
    const text = data.choices?.[0]?.message?.content || ''
    const out = JSON.parse(text)
    if (typeof out.title === 'string' && out.title.trim()) post.title = out.title.trim().slice(0, 90)
    if (typeof out.dek === 'string' && out.dek.trim()) post.dek = out.dek.trim().slice(0, 180)
    if (typeof out.intro === 'string' && out.intro.trim()) post.intro = out.intro.trim().slice(0, 500)
    const notes = new Map()
    for (const n of [...(out.updates || []), ...(out.ai || [])]) if (n?.url && n?.note) notes.set(n.url, String(n.note).slice(0, 240))
    for (const s of post.sections) for (const it of s.items) if (notes.has(it.url)) it.note = notes.get(it.url)
    post.model = model
  } catch (error) {
    console.warn(`model pass skipped: ${error.message}`)
  }
  return post
}

function buildReleaseItem(r) {
  return {
    title: `${r.name} released`,
    meta: `${r.app} · ${r.tag} · ${r.timeLabel || `${r.time} UK time`}`,
    url: r.url,
    source: 'GitHub Releases',
    text: r.assets.length ? `Files: ${r.assets.slice(0, 3).join(', ')}.` : '',
    bullets: r.notes,
  }
}

function fallbackIntro(updates, ai) {
  const parts = []
  if (updates.length) parts.push(`${updates.length} new app ${updates.length === 1 ? 'release' : 'releases'} from Mango's GitHub repositories`)
  if (ai.length) parts.push(`${ai.length} AI ${ai.length === 1 ? 'item' : 'items'} from public feeds`)
  if (!parts.length) return ''
  return `Today's brief covers ${parts.join(' and ')}. Every item links to its source.`
}

async function main() {
  console.log(`Writing post for ${target} (window from ${new Date(fromMs).toISOString()} to ${new Date(toMs).toISOString()})`)
  const [releases, ai] = await Promise.all([getReleases(), getAiItems()])
  console.log(`Found ${releases.length} release(s), ${ai.length} AI item(s)`)

  const sections = []
  if (releases.length) {
    sections.push({
      heading: 'App updates',
      intro: 'New versions published to GitHub Releases. Each entry links to the release and its files.',
      items: releases.map(buildReleaseItem),
    })
  }
  if (ai.length) {
    sections.push({
      heading: 'AI watch',
      intro: 'Recent items from public AI lab and publication feeds, newest first. The text after each headline is the feed\'s own summary.',
      items: ai.map((a) => ({
        title: a.title,
        meta: `${a.source} · ${a.date}`,
        url: a.url,
        source: a.source,
        text: a.excerpt,
      })),
    })
  }

  let title = `${longDate(target)}: daily brief`
  if (releases.length && !ai.length) title = `${longDate(target)}: app updates`
  if (!releases.length && ai.length) title = `${longDate(target)}: AI watch`
  if (!releases.length && !ai.length) title = `${longDate(target)}: a quiet day`

  let post = {
    slug: target,
    date: target,
    title,
    dek: releases.length || ai.length
      ? fallbackIntro(releases, ai)
      : 'No new releases and no new AI items were found in the public sources for this date.',
    kind: releases.length && ai.length ? 'mixed' : releases.length ? 'updates' : ai.length ? 'ai' : 'notes',
    intro: releases.length || ai.length
      ? fallbackIntro(releases, ai)
      : 'Today had nothing new in the tracked GitHub releases and nothing new in the public AI feeds. This post stays short and honest instead of filling the space.',
    sections,
    sources: [
      ...releases.map((r) => ({ title: `${r.app} ${r.tag}`, url: r.url, source: 'GitHub Releases' })),
      ...ai.map((a) => ({ title: a.title, url: a.url, source: a.source, feed: a.feedUrl })),
    ],
    generated: 'auto',
    model: 'none',
    window: { from: new Date(fromMs).toISOString(), to: new Date(toMs).toISOString() },
  }

  post = await modelPolish(post, releases, ai)
  mkdirSync(postsDir, { recursive: true })
  writeFileSync(outFile, JSON.stringify(post, null, 2) + '\n')
  buildBlog()
  console.log(`Wrote ${outFile}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
