// Shared helpers for the dev log and product writers. They turn raw release
// notes and changelog lines into short first-person paragraphs: one idea per
// paragraph, plain sentences, no bare file names and no CI plumbing.

const VERBS = {
  add: 'I added ', added: 'I added ',
  fix: 'I fixed ', fixed: 'I fixed ',
  update: 'I updated ', updated: 'I updated ',
  remove: 'I removed ', removed: 'I removed ',
  improve: 'I improved ', improved: 'I improved ',
  change: 'I changed ', changed: 'I changed ',
  refactor: 'I refactored ', refactored: 'I refactored ',
  rewrite: 'I rewrote ', rewrote: 'I rewrote ',
  rename: 'I renamed ', renamed: 'I renamed ',
  move: 'I moved ', moved: 'I moved ',
  handle: 'I handled ', handled: 'I handled ',
  ensure: 'I made sure ', ensured: 'I made sure ',
  allow: 'I allowed ', allowed: 'I allowed ',
  enable: 'I enabled ', enabled: 'I enabled ',
  disable: 'I disabled ', disabled: 'I disabled ',
  prevent: 'I prevented ', prevented: 'I prevented ',
  avoid: 'I avoided ', avoided: 'I avoided ',
  make: 'I made ', made: 'I made ',
  support: 'I added support for ', supported: 'I added support for ',
}

// Words that already read fine at the start of a paragraph.
const KEEP_START = new Set([
  'No', 'There', 'This', 'Reuse', 'README', 'Rejected', 'Adapted', 'Final', 'Every',
  'Clear', 'I', 'Stargate', 'Gate', 'SGC', 'Weapons', 'Willow', 'Pill', 'Hygiene',
])

export function cleanText(text, max = 400) {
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
  return s.slice(0, max).replace(/\s+\S*$/, '')
}

// Drop lines about CI, version bumps and bare file names.
export function isSkippableLine(s) {
  const t = String(s || '').trim()
  if (!t) return true
  if (/^(ci|chore|build|docs|test|refactor|style|perf|revert|release):/i.test(t)) return true
  if (/^(bump|merge|update deps|update dependencies|release v|cut release)/i.test(t)) return true
  if (/^[\w./-]+\.[a-z]{1,5}$/i.test(t) && !t.includes(' ')) return true
  if (/^(add|update|fix|remove|rename|move)\s+[\w./-]+\.[a-z]{1,5}$/i.test(t)) return true
  return false
}

function splitClauses(s) {
  const out = []
  let depth = 0
  let cur = ''
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    if (ch === ';' && depth === 0) {
      let j = i + 1
      while (j < s.length && s[j] === ' ') j++
      const next = j < s.length ? s[j] : ''
      if (next >= 'A' && next <= 'Z') {
        out.push(cur)
        cur = ''
        continue
      }
    }
    cur += ch
  }
  if (cur.trim()) out.push(cur)
  const merged = []
  for (const c of out) {
    if (c.trim().length < 12 && merged.length) merged[merged.length - 1] += '; ' + c.trim()
    else merged.push(c)
  }
  return merged
}

function toSentence(raw) {
  let t = String(raw || '').trim()
  if (!t) return null
  // "path/file.ext: what it does" becomes a sentence about writing the file.
  const pathColon = t.match(/^([A-Za-z0-9_./-]+\.[a-zA-Z]{1,5}|[A-Za-z0-9_./-]+\/[A-Za-z0-9_./-]+):\s*(.+)$/)
  if (pathColon) {
    t = `I wrote ${pathColon[1]} for ${pathColon[2].charAt(0).toLowerCase()}${pathColon[2].slice(1)}`
  } else {
    const m = t.match(/^([A-Za-z]+)(\b.*)$/)
    if (m && VERBS[m[1].toLowerCase()]) t = VERBS[m[1].toLowerCase()] + m[2].trimStart()
    else if (!/^I\s/.test(t) && !/^[0-9]/.test(t)) {
      const first = t.split(/\s+/)[0].replace(/[^A-Za-z]/g, '')
      if (!KEEP_START.has(first)) t = 'I added ' + t.charAt(0).toLowerCase() + t.slice(1)
    }
  }
  if (!/[.!?]$/.test(t)) t += '.'
  return t.charAt(0).toUpperCase() + t.slice(1)
}

// notes: array of raw lines (release bullets or changelog lines) -> paragraphs.
export function toProseIdeas(notes) {
  const seen = new Set()
  const out = []
  for (const raw of notes || []) {
    const s = cleanText(raw)
    if (isSkippableLine(s)) continue
    for (const clause of splitClauses(s)) {
      const sentence = toSentence(clause.trim())
      if (!sentence || sentence.length <= 8) continue
      if (seen.has(sentence)) continue
      seen.add(sentence)
      out.push(sentence)
    }
  }
  return out
}

// The closing paragraph: says plainly what is not tested yet.
export const UNTESTED_LINE =
  'I have not tested this release against a clean install yet. If something breaks, open an issue on the repository.'
