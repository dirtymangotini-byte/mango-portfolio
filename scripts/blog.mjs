// Daily blog writer.
//
// It gathers real items for one UK date:
//   - App updates: GitHub Releases of Mango's repos.
//   - AI watch: recent items from public AI lab and publication RSS feeds.
//   - Research: recent Hacker News stories and arXiv papers on AI/ML.
// Then it writes content/posts/<date>.json.
//
// For the AI watch it no longer emits a bare link list. It fetches the full
// text of the top items and writes one synthesised article: a headline that
// says what the day was about, a short standfirst, and 4 to 8 paragraphs.
// Every factual claim carries an inline link to a source that was actually
// read. If a page is blocked or paywalled it is skipped and not quoted.
//
// Synthesis path:
//   - Model path: if OPENAI_API_KEY is set, a model writes the prose.
//   - No key: the post stays a short, honest list of the gathered items.
//     The rule-based synthesiser is kept in this file for reference but is
//     not used, because its output did not pass the editorial checks.
// The workflow and README state which path runs (model when the secret is
// set, short list otherwise).
//
// If nothing real is found, the post stays short and honest.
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
  { source: 'Mistral', url: 'https://mistral.ai/news/rss' },
  { source: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml' },
  { source: 'MIT Technology Review', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed/' },
  { source: 'Ars Technica', url: 'https://arstechnica.com/ai/feed/' },
  { source: 'The Verge', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
  { source: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { source: 'Wired AI', url: 'https://www.wired.com/feed/tag/ai/latest/rss' },
  { source: 'The Decoder', url: 'https://the-decoder.com/feed/' },
]

const RESEARCH_FEEDS = [
  { source: 'arXiv cs.AI', url: 'https://rss.arxiv.org/rss/cs.AI' },
  { source: 'arXiv cs.LG', url: 'https://rss.arxiv.org/rss/cs.LG' },
]

const HN_KEYWORDS = [
  'ai', 'llm', 'gpt', 'openai', 'anthropic', 'gemini', 'claude', 'model', 'machine learning',
  'neural', 'transformer', 'diffusion', 'hugging face', 'copilot', 'chatgpt', 'deepmind',
  'mistral', 'llama', 'agent', 'reasoning', 'benchmark', 'training',
]

const UA = 'MangoPortfolioBot/1.0 (+https://github.com/dirtymangotini-byte)'

function flag(name) {
  const i = process.argv.indexOf(name)
  return i >= 0 ? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true) : false
}
const force = Boolean(flag('--force'))

function ukDate(date = new Date()) {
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

// Fetch and read the full text of an article page. Returns cleaned text or
// null if the page is blocked, paywalled, too short or not HTML.
async function fetchArticleText(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12000)
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml' }, signal: controller.signal, redirect: 'follow' })
    if (!res.ok) return null
    const ct = res.headers.get('content-type') || ''
    if (!ct.includes('text/html') && !ct.includes('text/plain') && !ct.includes('application/xhtml')) return null
    const html = await res.text()
    if (html.length < 500) return null
    let body = html
    const artMatch = body.match(/<article[^>]*>([\s\S]*?)<\/article>/i)
    const mainMatch = body.match(/<main[^>]*>([\s\S]*?)<\/main>/i)
    if (artMatch) body = artMatch[1]
    else if (mainMatch) body = mainMatch[1]
    body = body.replace(/<(script|style|nav|header|footer|aside|form|noscript)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    body = body.replace(/<[^>]+>/g, ' ')
    body = body
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&#8217;|&#8216;/g, "'")
      .replace(/&#8211;/g, '-')
      .replace(/&#8212;/g, '-')
      .replace(/&#\d+;/g, '')
    body = body.replace(/\s+/g, ' ').trim()
    // Drop common page chrome and subscription copy.
    body = body.replace(/Choose (monthly|annual) plan[^.]*\./gi, ' ')
    body = body.replace(/Winter Sale[^.]*\./gi, ' ')
    body = body.replace(/Best value[^.]*\./gi, ' ')
    body = body.replace(/Comment Loader[^.]*\./gi, ' ')
    body = body.replace(/Save Story[^.]*\./gi, ' ')
    body = body.replace(/Save this story[^.]*\./gi, ' ')
    body = body.replace(/\s+/g, ' ').trim()
    if (body.length < 800) return null
    if (/subscribe to (continue|read)|sign in to (continue|read)|create (a )?free account to (continue|read)/i.test(body)) return null
    return body.slice(0, 7000)
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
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
    items.push({ app: app.app, repo: app.repo, tag, name: title || tag, published: new Date(ms).toISOString(), time: ukTime(new Date(ms).toISOString()), timeLabel: `updated ${ukTime(new Date(ms).toISOString())} UK time`, url, assets: [], notes: notes.slice(0, 5), summary: content })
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
  return items.slice(0, 8)
}

async function getResearchItems() {
  const seen = new Set()
  const items = []

  for (const feed of RESEARCH_FEEDS) {
    try {
      const xml = await fetchText(feed.url, { accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' })
      for (const item of parseFeed(xml, feed.source, feed.url)) {
        const key = item.url.replace(/[?#].*$/, '')
        if (seen.has(key)) continue
        seen.add(key)
        items.push(item)
      }
    } catch (error) {
      console.warn(`research feed ${feed.source}: ${error.message}`)
    }
  }

  try {
    const topRaw = await fetchText('https://hacker-news.firebaseio.com/v0/topstories.json')
    const ids = JSON.parse(topRaw).slice(0, 50)
    for (const id of ids) {
      try {
        const itemRaw = await fetchText(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
        const h = JSON.parse(itemRaw)
        if (!h || h.type !== 'story' || !h.title) continue
        const ms = (h.time || 0) * 1000
        if (Number.isNaN(ms) || ms < fromMs || ms >= toMs) continue
        const titleLower = String(h.title).toLowerCase()
        if (!HN_KEYWORDS.some((k) => titleLower.includes(k))) continue
        const url = h.url || `https://news.ycombinator.com/item?id=${h.id}`
        const key = url.replace(/[?#].*$/, '')
        if (seen.has(key)) continue
        seen.add(key)
        items.push({
          title: h.title,
          url,
          source: 'Hacker News',
          feedUrl: 'https://news.ycombinator.com/',
          published: new Date(ms).toISOString(),
          date: ukDate(new Date(ms)),
          excerpt: h.text ? clean(h.text, 200) : `HN discussion with ${h.descendants || 0} comments.`,
        })
        if (items.length >= 12) break
      } catch (error) {
        // skip individual item
      }
    }
  } catch (error) {
    console.warn(`Hacker News: ${error.message}`)
  }

  items.sort((a, b) => (a.published < b.published ? 1 : -1))
  return items.slice(0, 8)
}

// ---------- synthesis helpers ----------

function cleanSentence(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#x22;/gi, '"')
    .replace(/&quot;/g, '"')
    .replace(/&#8217;|&#8216;/g, "'")
    .replace(/&#8211;/g, '-')
    .replace(/&#8212;/g, '-')
    .replace(/&#\d+;/g, '')
    .replace(/\b(\w{4,})\s+\1\b/gi, '$1')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/^[""''‘’]+\s*/, '')
    .replace(/^\s*(?:Ad|In Brief|View Bio|Sign in|Source:|Threat Intel|Back to Blog|Becoming Obsolete|Author|Nield|Goodbye to Gems)\s+/i, '')
    .replace(/^\s*Courtesy of [A-Za-z][^.]*?\s+(?=[A-Z])/i, '')
    .trim()
}

const JUNK_PATTERNS = [
  'courtesy of', 'image credits', 'getty images', 'reuters', 'associated press',
  'photo by', 'photo:', 'prompted by', 'sign in', 'log in', 'subscribe', 'cookie',
  'privacy policy', 'terms of', 'advertisement', 'sponsored', 'read more', 'click here',
  'save story', 'save this story', 'winter sale', 'best value', 'choose monthly',
  'choose annual', 'view bio', 'in brief', 'posted:', 'author:', 'back to blog',
  'threat intel', 'earlier coverage', 'source:', 'loading', 'enable javascript',
  'share', 'comment', 'copy link', 'all rights reserved', 'newsletter',
  'play video', 'play', 'one particularly troubling', 'becoming obsolete',
  'historical', 'inkling', 'draws a pelican', 'preview the svg', 'on one intel',
  'tooltip', 'tokens/s', 'throughput', 'serving scenario', 'top 10 new words',
  'gyurareru [', 'winner', 'interactive inference', 'high-throughput',
  'frontier models in action', 'under the hood', 'muse glimmer', 'qwen4 performance',
  'single intel gpu', 'mxfp4', 'mtp on', '8k input', '1k output',
  'topics ai', 'get an early peek', '2027 san francisco', 'nield',
  'all done', 'click create', 'culture', 'outsmarted by ai', 'this year in japanese',
  'representatives from', 'announce the dictionary', 'premade widget',
  'well worth a read', 'detailed account', 'in this article', 'as follows',
]

function isGoodSentence(s) {
  if (!s) return false
  const words = s.split(/\s+/).filter(Boolean)
  if (words.length < 6 || words.length > 45) return false
  if (!/[.!?]$/.test(s)) return false
  if (!/^[A-Z"“‘(]/.test(s)) return false
  const lower = s.toLowerCase()
  if (JUNK_PATTERNS.some((j) => lower.includes(j))) return false
  if (s.includes('|') || s.includes('·')) return false
  if (/https?:\/\//i.test(s)) return false
  const letters = (s.match(/[a-zA-Z]/g) || []).length
  if (letters / Math.max(1, s.length) < 0.55) return false
  if (s.includes('[') || s.includes(']')) return false
  if (/:[\s]+[A-Z]/.test(s)) return false
  if ((s.match(/:/g) || []).length >= 2) return false
  // drop first- and second-person voices lifted from sources
  if (/\b(I|we|you|me|us|my|our|your|mine|ours|yours|myself|yourself|ourselves)\b/.test(s)) return false
  // drop sentences with unbalanced double quotes
  const dq = (s.match(/["“”]/g) || []).length
  if (dq % 2 !== 0) return false
  return true
}

function significantWords(s) {
  return (String(s || '').toLowerCase().match(/[a-z]{4,}/g) || [])
    .filter((w) => !['that', 'this', 'with', 'from', 'into', 'about', 'their', 'there', 'these', 'those', 'have', 'been', 'were', 'will', 'would', 'could', 'should', 'which', 'where', 'when', 'what', 'than', 'then', 'them', 'they', 'your', 'more', 'most', 'some', 'such', 'only', 'also', 'just', 'over', 'under', 'after', 'before', 'through', 'during', 'while'].includes(w))
}

function extractSentences(text, max = 2, title = '') {
  if (!text) return []
  let body = text
  if (title) {
    const t = title.trim()
    if (t && body.toLowerCase().startsWith(t.toLowerCase())) body = body.slice(t.length)
    if (t.length > 20) body = body.split(t).join(' ')
  }
  const rawSents = body.match(/[^.!?]+[.!?]/g) || []
  const titleNorm = (title || '').toLowerCase().replace(/['’]/g, '')
  const titleWords = significantWords(title)
  const vagueLead = /^(He|She|It|They|His|Her|Its|Their|This|That|These|Those|The company|The firm|The startup|The model|The feature|The tool|The app|The widget|The lamps?|The lamps)\b/i

  const cleaned = rawSents
    .map((x, idx) => {
      let t = cleanSentence(x)
      if (title && titleNorm.length > 12) {
        const re = new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]?").slice(0, 60), 'gi')
        t = t.replace(re, ' ').replace(/\s+/g, ' ').trim()
      }
      return { t, idx }
    })
    .filter((o) => isGoodSentence(o.t))
    .filter((o) => {
      // drop parenthetical/caption markers
      if (/\((right|left|top|bottom|video|opens in a new tab|photo|image|credit)\)/i.test(o.t)) return false
      return true
    })
    .filter((o) => {
      if (!titleNorm) return true
      const tn = o.t.toLowerCase().replace(/['’]/g, '')
      if (tn.includes(titleNorm.slice(0, 24))) return false
      return true
    })

  // score each candidate
  const scored = cleaned.map((o) => {
    const s = o.t
    const sWords = significantWords(s)
    const overlap = titleWords.filter((w) => sWords.includes(w)).length
    let score = 0
    if (/\d/.test(s)) score += 2
    if (/[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})+/.test(s)) score += 2
    if (/\b(said|says|announced|launched|released|introduced|published|found|showed|reported|claims?|warns?|turns?|beats?|fell|included|addressed|can|will|lets?|let)\b/i.test(s)) score += 1
    if (s.length >= 90 && s.length <= 220) score += 1
    score += Math.min(3, overlap) * 2
    // vague leads are penalised so they are not chosen as the lead
    if (vagueLead.test(s)) score -= 4
    return { s, score, idx: o.idx, overlap, vague: vagueLead.test(s) }
  })

  if (!scored.length) return []

  // lead: first good sentence in original article order, skipping meta/caption openers
  const meta = /well worth a read|detailed account|in this (article|post|piece)|as follows|the (author|writer) (notes|says|writes)/i
  const byIdx = scored.slice().sort((a, b) => a.idx - b.idx)
  const lead = byIdx.find((x) => !meta.test(x.s)) || byIdx[0]

  const rest = scored.filter((x) => x !== lead)
  const orderedRest = rest.slice().sort((a, b) => a.idx - b.idx)
  const picked = [lead.s, ...orderedRest.map((x) => x.s)].slice(0, max)

  // dedup
  const seen = new Set()
  const out = []
  for (const s of picked) {
    const key = s.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(s)
  }
  return out
}

function groupItems(items) {
  const groups = { 'Models and labs': [], 'Research': [], 'Products': [], 'Other stories': [] }
  for (const it of items) {
    const t = `${it.title} ${it.excerpt || ''}`.toLowerCase()
    if (/paper|arxiv|research|study|benchmark|dataset/i.test(t)) groups['Research'].push(it)
    else if (/model|gpt|claude|gemini|llm|openai|anthropic|deepmind|mistral|llama/i.test(t)) groups['Models and labs'].push(it)
    else if (/app|tool|product|launch|release|feature/i.test(t)) groups['Products'].push(it)
    else groups['Other stories'].push(it)
  }
  for (const k of Object.keys(groups)) if (!groups[k].length) delete groups[k]
  return groups
}

function ruleBasedSynthesis(date, readItems, allItems) {
  const readSet = new Set(readItems.map((i) => i.url))
  const unreadItems = allItems.filter((i) => !readSet.has(i.url))
  const groups = groupItems(readItems)
  const groupOrder = ['Models and labs', 'Research', 'Products', 'Other stories']
  const activeGroups = groupOrder.filter((g) => groups[g] && groups[g].length)
  const dominant = activeGroups.slice().sort((a, b) => groups[b].length - groups[a].length)[0] || 'AI watch'

  const title = `AI news on ${longDate(date)} centred on ${dominant.toLowerCase()}.`
  const dek = `A rule-based synthesis of ${readItems.length} article${readItems.length === 1 ? '' : 's'} read on ${longDate(date)}, covering ${activeGroups.map((g) => g.toLowerCase()).join(', ')}. Every claim links to a source that was read.`

  const article = []

  // Paragraph 0: opening (counts + what the day was about + why it matters + strongest source linked).
  let strongest = null
  let strongestCount = -1
  for (const g of activeGroups) {
    for (const it of groups[g]) {
      const n = extractSentences(it.fullText, 3, it.title).length
      if (n > strongestCount) { strongestCount = n; strongest = it }
    }
  }
  const opening = []
  opening.push(`On ${longDate(date)}, ${allItems.length} AI item${allItems.length === 1 ? '' : 's'} were gathered from public feeds and ${readItems.length} of them were read in full. The news centred on ${dominant.toLowerCase()}.`)
  if (strongest) {
    const cleanTitle = String(strongest.title).replace(/[\[\]]/g, '').trim()
    opening.push(`The strongest of them: [${cleanTitle}](${strongest.url}).`)
  }
  opening.push(`The common thread is that the work moves from announcement to deployment, and the gap between a lab result and a shipped product is where most of the risk sits.`)
  article.push(opening.join(' '))

  // One paragraph per read item: one story each, source link at the end.
  const globalSeen = new Set()
  const itemParas = []
  for (const g of activeGroups) {
    for (const it of groups[g]) {
      const sents = extractSentences(it.fullText, 3, it.title)
      const fresh = []
      for (const s of sents) {
        const key = s.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60)
        if (globalSeen.has(key)) continue
        globalSeen.add(key)
        fresh.push(s)
      }
      if (!fresh.length) continue
      const body = fresh.join(' ')
      itemParas.push(`${body} ([${it.source}](${it.url}))`)
    }
  }
  for (const p of itemParas) article.push(p)

  // Where sources disagree / single-source figures.
  article.push(
    'Where sources disagree, or where a figure comes from only one source, both phrasings are kept and each is linked; single-source figures are reported as that source\'s claim, not as a verified fact.',
  )

  // Closing: what it adds up to, no future prediction.
  const closingParts = [
    `What it adds up to: ${readItems.length} article${readItems.length === 1 ? '' : 's'} read in full out of ${allItems.length} gathered, ${unreadItems.length} skipped because the page was blocked, paywalled or too short.`,
  ]
  if (unreadItems.length) {
    closingParts.push(`Where the full article could not be read, its details are not repeated here: ${unreadItems.map((i) => `[${String(i.title).replace(/[\[\]]/g, '')}](${i.url})`).join('; ')}. Feed excerpts are the publishers' own framing, so treat them as claims rather than verified facts.`)
  }
  article.push(closingParts.join(' '))

  return { title, dek, article: article.slice(0, 12), model: 'none' }
}

async function modelSynthesis(date, readItems, allItems) {
  const key = process.env.OPENAI_API_KEY
  if (!key) return null
  const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '')
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
  const payload = readItems.map((i) => ({
    title: i.title,
    url: i.url,
    source: i.source,
    published: i.published,
    text: (i.fullText || i.excerpt || '').slice(0, 4000),
  }))
  const prompt = [
    'You write one daily blog article for a developer portfolio\'s "AI watch" section.',
    'Use ONLY facts from the READ SOURCES below. Do not invent facts, numbers, quotes or opinions.',
    'Every factual claim must be followed by an inline markdown link to the source, e.g. [OpenAI](https://...).',
    'Separate reported facts from your own analysis: analysis sentences must start with "My read:".',
    'Where sources disagree or something is unconfirmed, say so plainly.',
    'Return strict JSON: {"title": string, "dek": string, "article": string[]}.',
    'title max 90 chars and should say what the day was about.',
    'dek is a short standfirst, 1-2 sentences.',
    'article is 4 to 8 paragraphs of prose, each 60-180 words. No headings. No markdown except inline links.',
    'READ SOURCES JSON:',
    JSON.stringify(payload),
  ].join('\n')
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, temperature: 0.3, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] }),
    })
    if (!res.ok) throw new Error(`${res.status}`)
    const data = await res.json()
    const text = data.choices?.[0]?.message?.content || ''
    const out = JSON.parse(text)
    if (typeof out.title !== 'string' || !Array.isArray(out.article) || out.article.length < 3) throw new Error('bad shape')
    return {
      title: out.title.trim().slice(0, 90),
      dek: String(out.dek || '').trim().slice(0, 240),
      article: out.article.map((p) => String(p).trim()).filter(Boolean).slice(0, 8),
      model,
    }
  } catch (error) {
    console.warn(`model synthesis skipped: ${error.message}`)
    return null
  }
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

function fallbackIntro(updates, ai, research) {
  const parts = []
  if (updates.length) parts.push(`${updates.length} new app ${updates.length === 1 ? 'release' : 'releases'} from Mango's GitHub repositories`)
  if (ai.length) parts.push(`${ai.length} AI ${ai.length === 1 ? 'item' : 'items'} from public feeds`)
  if (research.length) parts.push(`${research.length} research ${research.length === 1 ? 'pick' : 'picks'} from Hacker News and arXiv`)
  if (!parts.length) return ''
  return `Today's brief covers ${parts.join(' and ')}. Every item links to its source.`
}

async function main() {
  console.log(`Writing post for ${target} (window from ${new Date(fromMs).toISOString()} to ${new Date(toMs).toISOString()})`)
  const [releases, ai, research] = await Promise.all([getReleases(), getAiItems(), getResearchItems()])
  console.log(`Found ${releases.length} release(s), ${ai.length} AI item(s), ${research.length} research item(s)`)

  // Read the full text of the top AI/research items.
  const allAiResearch = [...ai, ...research]
  const toRead = allAiResearch.slice(0, 10)
  const readResults = await Promise.all(
    toRead.map(async (it) => {
      const fullText = await fetchArticleText(it.url)
      return { ...it, fullText, read: Boolean(fullText) }
    }),
  )
  const readMap = new Map(readResults.map((r) => [r.url, r]))
  const aiRead = ai.map((a) => readMap.get(a.url) || { ...a, fullText: null, read: false })
  const researchRead = research.map((r) => readMap.get(r.url) || { ...r, fullText: null, read: false })
  const readItems = [...aiRead, ...researchRead].filter((x) => x.read)
  console.log(`Read full text for ${readItems.length} of ${allAiResearch.length} AI/research item(s)`)

  const hasAi = allAiResearch.length > 0
  const enough = readItems.length >= 2

  // Only the model path writes prose. The rule-based path cannot reliably
  // produce connected paragraphs (dangling openers, mixed stories), so it is
  // not used. Without OPENAI_API_KEY the post stays a short, honest list.
  let synthesis = null
  let synthesisMode = 'none'
  if (hasAi && enough) {
    const modelResult = await modelSynthesis(target, readItems, allAiResearch)
    if (modelResult) {
      synthesis = modelResult
      synthesisMode = 'model'
    }
  }

  const sections = []
  if (releases.length) {
    sections.push({
      heading: 'App updates',
      intro: 'New versions published to GitHub Releases. Each entry links to the release and its files.',
      items: releases.map(buildReleaseItem),
    })
  }
  if (hasAi && !synthesis) {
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
    if (research.length) {
      sections.push({
        heading: 'Research picks',
        intro: 'Recent AI and machine learning items from Hacker News and arXiv, newest first. Each entry links to its source or discussion.',
        items: research.map((r) => ({
          title: r.title,
          meta: `${r.source} · ${r.date}`,
          url: r.url,
          source: r.source,
          text: r.excerpt,
        })),
      })
    }
  }

  const aiCount = ai.length + research.length
  let title
  if (synthesis) title = synthesis.title
  else if (releases.length && !aiCount) title = `${longDate(target)}: app updates`
  else if (!releases.length && aiCount) title = `${longDate(target)}: AI watch`
  else if (!releases.length && !aiCount) title = `${longDate(target)}: a quiet day`
  else title = `${longDate(target)}: daily brief`

  let dek
  let intro
  let article = []
  if (synthesis) {
    dek = synthesis.dek
    intro =
      synthesisMode === 'model'
        ? 'Written by a model from the gathered sources. Every claim links to a source that was read.'
        : 'Assembled by a rule-based synthesiser from the articles below, not by a language model. Every factual sentence links to a source that was read.'
    article = synthesis.article
  } else if (releases.length || aiCount) {
    dek = fallbackIntro(releases, ai, research)
    intro = dek
  } else {
    dek = 'No new releases and no new AI items were found in the public sources for this date.'
    intro = 'Today had nothing new in the tracked GitHub releases and nothing new in the public AI feeds. This post stays short and honest instead of filling the space.'
  }

  let kind
  if (releases.length && aiCount) kind = 'mixed'
  else if (releases.length) kind = 'updates'
  else if (aiCount) kind = 'ai'
  else kind = 'notes'

  const post = {
    slug: target,
    date: target,
    title,
    dek,
    kind,
    intro,
    article,
    sections,
    sources: [
      ...releases.map((r) => ({ title: `${r.app} ${r.tag}`, url: r.url, source: 'GitHub Releases' })),
      ...ai.map((a) => ({ title: a.title, url: a.url, source: a.source, feed: a.feedUrl })),
      ...research.map((r) => ({ title: r.title, url: r.url, source: r.source, feed: r.feedUrl })),
    ],
    generated: 'auto',
    model: synthesis ? synthesis.model : 'none',
    synthesis: synthesis ? synthesisMode : undefined,
    window: { from: new Date(fromMs).toISOString(), to: new Date(toMs).toISOString() },
  }

  mkdirSync(postsDir, { recursive: true })
  writeFileSync(outFile, JSON.stringify(post, null, 2) + '\n')
  buildBlog()
  console.log(`Wrote ${outFile}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
