// Product features blog stream. Runs alongside scripts/blog.mjs in the daily
// workflow. For each of Mango's product repos it looks at GitHub Releases and
// CHANGELOG.md and writes one short plain-English post for every version that
// has not been posted yet (tracked in src/data/product_seen.json).
//
// Story Forge is paused and Mango City is retired, so both are skipped.
//
// Usage: node scripts/product-blog.mjs [--date YYYY-MM-DD]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { buildBlog } from './build-blog.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const postsDir = join(root, 'content', 'posts')
const stateFile = join(root, 'src', 'data', 'product_seen.json')
const OWNER = 'dirtymangotini-byte'

const PRODUCT_REPOS = [
  { repo: 'willow-period-tracker', app: 'Willow Period Tracker' },
  { repo: 'slingshot-launcher', app: 'Slingshot' },
  { repo: 'story-forge-android', app: 'Story Forge', skip: true },
  { repo: 'second-brain-android', app: 'Second Brain' },
  { repo: 'tesco-reduced-to-clear', app: 'Tesco Reduced to Clear tracker' },
  { repo: 'nhs-provider-atlas', app: 'NHS Provider Atlas' },
  { repo: 'nhs-public-data', app: 'NHS public data' },
]

const UA = 'MangoPortfolioBot/1.0 (+https://github.com/dirtymangotini-byte)'

function flag(name) {
  const i = process.argv.indexOf(name)
  return i >= 0 ? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true) : false
}
function ukDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
function longDate(ymd) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${ymd}T12:00:00Z`))
}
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
function isVersion(tag) {
  return /^v?\d+(\.\d+){1,2}/.test(String(tag || ''))
}
function versionOf(tag) {
  return String(tag).replace(/^v/, '')
}
async function getChangelog(repo) {
  const out = {}
  for (const branch of ['main', 'master']) {
    try {
      const md = await fetchText(`https://raw.githubusercontent.com/${OWNER}/${repo}/${branch}/CHANGELOG.md`)
      let version = ''
      for (const line of md.split(/\r?\n/)) {
        const h = line.match(/^##\s+v?([0-9][\w.-]*)/)
        if (h) { version = h[1]; out[version] = []; continue }
        const b = line.match(/^\s*[-*]\s+(.*)/)
        if (version && b) out[version].push(clean(b[1], 220))
      }
      return out
    } catch { /* no changelog */ }
  }
  return out
}
function releaseNotes(body, title) {
  const lines = String(body || '').split(/\r?\n/)
  let start = lines.findIndex((l) => /^#{2,3}\s+what('s| is) new/i.test(l.trim()))
  const scope = start >= 0 ? lines.slice(start + 1) : lines
  const bullets = scope.filter((l) => /^[-*]\s+/.test(l.trim())).map((l) => clean(l.replace(/^\s*[-*]\s+/, ''), 220))
  const good = bullets.filter((b) => !/^(download|requirements|install|built from)/i.test(b))
  if (good.length) return good.slice(0, 6)
  const paras = String(body || '').split(/\n\s*\n/).map((p) => clean(p, 220)).filter(Boolean)
  return paras.slice(0, 2).filter((p) => p !== clean(title, 220))
}

const target = typeof flag('--date') === 'string' ? flag('--date') : ukDate()
if (!/^\d{4}-\d{2}-\d{2}$/.test(target)) throw new Error(`Bad --date: ${target}`)

// Load state.
let state = {}
if (existsSync(stateFile)) {
  try { state = JSON.parse(readFileSync(stateFile, 'utf8')) } catch { state = {} }
}

mkdirSync(postsDir, { recursive: true })
mkdirSync(dirname(stateFile), { recursive: true })

let wroteAny = false
let seeded = false

// If state is empty, seed it with every version currently present, so we do
// not flood the blog with old releases on the first run.
const stateEmpty = Object.keys(state).length === 0

async function scanRepo(cfg) {
  if (cfg.skip) {
    console.log(`Skipping ${cfg.repo} (paused/retired)`)
    return
  }
  const repo = cfg.repo
  if (!state[repo]) state[repo] = []
  const seen = new Set(state[repo])
  const changelog = await getChangelog(repo)

  const releaseMap = new Map()
  const headers = { accept: 'application/vnd.github+json' }
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  try {
    const raw = await fetchText(`https://api.github.com/repos/${OWNER}/${repo}/releases?per_page=30`, headers)
    const releases = JSON.parse(raw)
    for (const r of releases) {
      if (r.draft) continue
      if (!isVersion(r.tag_name)) continue
      releaseMap.set(versionOf(r.tag_name), r)
    }
  } catch (error) {
    console.warn(`releases ${repo}: ${error.message}`)
  }

  // Candidate versions from releases and changelog.
  const candidates = new Set()
  for (const v of releaseMap.keys()) candidates.add(v)
  for (const v of Object.keys(changelog)) if (isVersion(v)) candidates.add(versionOf(v))

  // Seed mode: mark all current versions seen, write nothing.
  if (stateEmpty) {
    for (const v of candidates) if (!seen.has(v)) { seen.add(v); state[repo].push(v) }
    console.log(`${repo}: seeded ${candidates.size} version(s)`)
    seeded = true
    return
  }

  for (const v of candidates) {
    if (seen.has(v)) continue
    const r = releaseMap.get(v)
    const url = r?.html_url || `https://github.com/${OWNER}/${repo}/blob/main/CHANGELOG.md`
    const notes = (changelog[v] && changelog[v].length) ? changelog[v] : (r ? releaseNotes(r.body || '', r.name || v) : [])
    const outFile = join(postsDir, `${target}-${repo}-${v.replace(/[^a-zA-Z0-9.-]/g, '_')}.json`)
    const slug = `${target}--${repo}--${v}`
    const post = {
      slug,
      date: target,
      title: `${cfg.app} ${v}: what's new`,
      dek: notes.length ? clean(notes[0], 160) : `New release of ${cfg.app}.`,
      kind: 'product',
      intro: notes.length >= 2
        ? `Version ${v} of ${cfg.app} brings ${notes.length} changes: ${notes.slice(0, 3).map((n) => n.replace(/\.$/, '')).join('; ')}. Every detail below links to the release or the changelog.`
        : `A short note on the new features in ${cfg.app} version ${v}, found on ${longDate(target)}. Every detail links to the release or the changelog.`,
      article: notes.length >= 2
        ? [`Version ${v} of ${cfg.app} brings ${notes.length} changes. ${notes.map((n) => n.endsWith('.') ? n : n + '.').join(' ')} All of these come from the project's own release notes or changelog; nothing is invented.`]
        : [],
      sections: [
        {
          heading: 'What’s new',
          intro: 'Plain-English summary from the release notes or changelog. Nothing is invented; every bullet is the project’s own text.',
          items: [
            {
              title: `${cfg.app} ${v}`,
              meta: `${cfg.app} · v${v} · found ${target}`,
              url,
              source: r ? 'GitHub Releases' : 'CHANGELOG.md',
              bullets: notes.length ? notes.slice(0, 6) : ['See the linked release or changelog for details.'],
            },
          ],
        },
      ],
      sources: [{ title: `${cfg.app} ${v}`, url, source: r ? 'GitHub Releases' : 'CHANGELOG.md' }],
      generated: 'auto',
      model: 'none',
      window: { from: new Date(`${target}T00:00:00Z`).toISOString(), to: new Date(`${target}T00:00:00Z`).toISOString() },
    }
    writeFileSync(outFile, JSON.stringify(post, null, 2) + '\n')
    console.log(`Wrote product post: ${outFile}`)
    wroteAny = true
    // mark seen
    seen.add(v)
    state[repo].push(v)
  }
}

console.log(`Product scan for ${target}`)
for (const cfg of PRODUCT_REPOS) {
  try { await scanRepo(cfg) } catch (error) { console.warn(`${cfg.repo}: ${error.message}`) }
}

// Save state.
writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n')
console.log(`Saved state to ${stateFile}`)

buildBlog()
console.log('Done')