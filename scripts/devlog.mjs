// Dev log writer. For each of Mango's project repos it looks at GitHub
// Releases and CHANGELOG.md and writes one post for every version that has not
// been posted yet (tracked in src/data/devlog_seen.json).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cleanText, isSkippableLine } from './prose.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const postsDir = join(root, 'content', 'posts')
const stateFile = join(root, 'src', 'data', 'devlog_seen.json')
const OWNER = 'dirtymangotini-byte'

const PROJECT_REPOS = [
  { repo: 'stargate-mod', app: 'Chevron' },
  { repo: 'freight-baron', app: 'Freight Baron' },
  { repo: 'mango-city', app: 'Mango City' },
  { repo: 'nhs-provider-atlas', app: 'NHS Provider Atlas' },
  { repo: 'nhs-public-data', app: 'NHS public data' },
  { repo: 'property-data-platform', app: 'Property Data Platform' },
  { repo: 'tesco-reduced-to-clear', app: 'Tesco Reduced to Clear' },
  { repo: 'slingshot-launcher', app: 'Slingshot' },
  { repo: 'willow-period-tracker', app: 'Willow Period Tracker' },
  { repo: 'second-brain-android', app: 'Second Brain' },
  { repo: 'story-forge-android', app: 'Story Forge' },
  { repo: 'org-gtd', app: 'Org GTD' },
  { repo: 'regexp-download-organizer-firefox', app: 'RegExp Download Organizer' },
]

const UA = 'MangoPortfolioBot/1.0 (+https://github.com/dirtymangotini-byte)'
function flag(name) {
  const i = process.argv.indexOf(name)
  return i >= 0 ? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true) : false
}
function ukDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
function isVersion(tag) { return /^v?\d+(\.\d+){1,2}/.test(String(tag || '')) }
function versionOf(tag) { return String(tag).replace(/^v/, '') }
async function fetchText(url, headers = {}) {
  const res = await fetch(url, { headers: { 'user-agent': UA, ...headers } })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.text()
}
async function getChangelog(repo) {
  const out = {}
  for (const branch of ['main', 'master']) {
    try {
      const md = await fetchText(`https://raw.githubusercontent.com/${OWNER}/${repo}/${branch}/CHANGELOG.md`)
      let version = ''
      for (const line of md.split(/\r?\n/)) {
        const h = line.match(/^##\s*\[?v?([0-9][\w.-]*)/)
        if (h) { version = h[1]; out[version] = []; continue }
        const b = line.match(/^\s*[-*]\s+(.*)/)
        if (version && b) out[version].push(cleanText(b[1]))
      }
      return out
    } catch { /* no changelog */ }
  }
  return out
}
function releaseNotes(body) {
  const lines = String(body || '').split(/\r?\n/)
  let start = lines.findIndex((l) => /^#{2,3}\s+what('s| is) new/i.test(l.trim()))
  const scope = start >= 0 ? lines.slice(start + 1) : lines
  const bullets = scope.filter((l) => /^[-*]\s+/.test(l.trim())).map((l) => cleanText(l.replace(/^\s*[-*]\s+/, '')))
  const good = bullets.filter((b) => !/^(download|requirements|install|built from)/i.test(b))
  if (good.length) return good.slice(0, 8)
  const paras = String(body || '').split(/\n\s*\n/).map((p) => cleanText(p)).filter(Boolean)
  return paras.slice(0, 3)
}

const target = typeof flag('--date') === 'string' ? flag('--date') : ukDate()
if (!/^\d{4}-\d{2}-\d{2}$/.test(target)) throw new Error(`Bad --date: ${target}`)
const onlyRepo = typeof flag('--repo') === 'string' ? flag('--repo') : null
const onlyVersion = typeof flag('--version') === 'string' ? flag('--version') : null
const force = process.argv.includes('--force')

let state = {}
if (existsSync(stateFile)) { try { state = JSON.parse(readFileSync(stateFile, 'utf8')) } catch { state = {} } }
mkdirSync(postsDir, { recursive: true })
mkdirSync(dirname(stateFile), { recursive: true })

async function scanRepo(cfg) {
  const repo = cfg.repo
  if (onlyRepo && onlyRepo !== repo) return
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
  } catch (error) { console.warn(`releases ${repo}: ${error.message}`) }
  const candidates = new Set([...releaseMap.keys(), ...Object.keys(changelog).filter(isVersion).map(versionOf)])
  if (onlyVersion) for (const v of [...candidates]) if (v !== onlyVersion) candidates.delete(v)
  if (Object.keys(state).length === 0) {
    for (const v of candidates) if (!seen.has(v)) { seen.add(v); state[repo].push(v) }
    console.log(`${repo}: seeded ${candidates.size} version(s)`)
    return
  }
  for (const v of candidates) {
    if (seen.has(v) && !force) continue
    const r = releaseMap.get(v)
    const url = r?.html_url || `https://github.com/${OWNER}/${repo}/releases/tag/v${v}`
    const notes = (changelog[v] && changelog[v].length) ? changelog[v] : (r ? releaseNotes(r.body || '') : [])
    const outFile = join(postsDir, `${target}--${repo}--${v.replace(/[^a-zA-Z0-9.-]/g, '_')}.json`)
    const slug = `${target}--${repo}--${v}`
    const oneChange = (notes || []).map((b) => cleanText(b)).find((b) => !isSkippableLine(b)) || null
    const shipped = `${cfg.app} ${v} is out.`
    const linkLine = `Release notes: ${url}`
    const article = [shipped, ...(oneChange ? [oneChange] : []), linkLine]
    const dek = cleanText(shipped, 160)
    const post = {
      slug, date: target, title: `${cfg.app} ${v}: what's new`, dek, kind: 'updates',
      intro: `${cfg.app} ${v} is out.`, article,
      sections: [{ heading: 'What’s new', intro: 'What changed in this version.',
        items: [{ title: `${cfg.app} ${v}`, meta: `${cfg.app} · v${v} · released ${target}`, url,
          source: r ? 'GitHub Releases' : 'CHANGELOG.md', text: dek, bullets: [] }] }],
      sources: [{ title: `${cfg.app} ${v}`, url, source: r ? 'GitHub Releases' : 'CHANGELOG.md' }],
      generated: 'auto', model: 'none', synthesis: 'rule-based',
      window: { from: new Date(`${target}T00:00:00Z`).toISOString(), to: new Date(`${target}T00:00:00Z`).toISOString() },
    }
    const ALLOWED_KINDS = new Set(['updates', 'product', 'release'])
    if (!ALLOWED_KINDS.has(post.kind)) throw new Error(`Refusing to publish non-dev-log post (kind=${post.kind}) for ${cfg.app} ${v}`)
    writeFileSync(outFile, JSON.stringify(post, null, 2) + '\n')
    console.log(`Wrote dev log post: ${outFile}`)
    seen.add(v)
    if (!state[repo].includes(v)) state[repo].push(v)
  }
}

console.log(`Dev log scan for ${target}`)
for (const cfg of PROJECT_REPOS) { try { await scanRepo(cfg) } catch (error) { console.warn(`${cfg.repo}: ${error.message}`) } }
writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n')
console.log(`Saved state to ${stateFile}`)
await import('./build-blog.mjs')
console.log('Done')
