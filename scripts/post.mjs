// Add or edit a blog post by hand.
//
//   node scripts/post.mjs list
//   node scripts/post.mjs edit 2026-12-24      (opens the JSON in $EDITOR, or prints its path)
//   node scripts/post.mjs new                  (asks for a title, date and kind, then opens the JSON)
//   node scripts/post.mjs new --date 2026-12-25 --title "My title" --kind ai --text "First paragraph"
//   node scripts/post.mjs remove 2026-12-24
//
// After saving, run `node scripts/build-blog.mjs`, then commit and push. The
// live site reads public/blog/posts.json from GitHub, so the post appears
// without a new site deploy.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

import { buildBlog } from './build-blog.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const postsDir = join(root, 'content', 'posts')

function arg(name) {
  const i = process.argv.indexOf(name)
  return i >= 0 ? process.argv[i + 1] : undefined
}
function ukToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}
function openEditor(file) {
  const editor = process.env.EDITOR || process.env.VISUAL
  if (!editor) {
    console.log(`Edit this file by hand: ${file}`)
    return
  }
  const res = spawnSync(editor, [file], { stdio: 'inherit', shell: true })
  if (res.status !== 0) console.warn('Editor closed with an error. The file was saved as it is.')
}

async function main() {
  const [cmd, target] = process.argv.slice(2).filter((a) => !a.startsWith('--') && a !== arg('--date') && a !== arg('--title') && a !== arg('--kind') && a !== arg('--text') && a !== arg('--url'))
  mkdirSync(postsDir, { recursive: true })

  if (cmd === 'list') {
    const files = readdirSync(postsDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse()
    for (const f of files) {
      const p = JSON.parse(readFileSync(join(postsDir, f), 'utf8'))
      console.log(`${p.date}  [${p.kind}]  ${p.title}  (${p.generated === 'auto' ? 'auto' : 'manual'})`)
    }
    if (!files.length) console.log('No posts yet.')
    return
  }

  if (cmd === 'edit') {
    if (!target || !/^\d{4}-\d{2}-\d{2}$/.test(target)) throw new Error('Use: node scripts/post.mjs edit YYYY-MM-DD')
    const file = join(postsDir, `${target}.json`)
    if (!existsSync(file)) throw new Error(`No post for ${target}. Use "new --date ${target}" first.`)
    openEditor(file)
    JSON.parse(readFileSync(file, 'utf8'))
    buildBlog()
    console.log('Saved. Commit and push to publish.')
    return
  }

  if (cmd === 'remove') {
    if (!target || !/^\d{4}-\d{2}-\d{2}$/.test(target)) throw new Error('Use: node scripts/post.mjs remove YYYY-MM-DD')
    const file = join(postsDir, `${target}.json`)
    if (!existsSync(file)) throw new Error(`No post for ${target}.`)
    rmSync(file)
    buildBlog()
    console.log(`Removed ${target}. Commit and push to publish.`)
    return
  }

  if (cmd === 'new') {
    const date = arg('--date') || ukToday()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Date must be YYYY-MM-DD')
    const file = join(postsDir, `${date}.json`)
    if (existsSync(file) && !process.argv.includes('--force')) throw new Error(`A post for ${date} already exists. Use "edit ${date}" or pass --force.`)

    let title = arg('--title')
    let kind = arg('--kind')
    const text = arg('--text')
    if ((!title || !kind) && process.stdin.isTTY) {
      const rl = createInterface({ input: process.stdin, output: process.stdout })
      if (!title) title = (await rl.question('Title: ')).trim()
      if (!kind) kind = (await rl.question('Kind (updates / ai / mixed / notes): ')).trim() || 'notes'
      rl.close()
    }
    title = title || `Note for ${date}`
    kind = ['updates', 'ai', 'mixed', 'notes'].includes(kind) ? kind : 'notes'
    const paragraphs = text ? [text] : []
    const post = {
      slug: date,
      date,
      title,
      dek: paragraphs[0] ? paragraphs[0].slice(0, 150) : '',
      kind,
      intro: paragraphs[0] || '',
      sections: kind === 'notes' ? [] : [{ heading: kind === 'ai' ? 'AI watch' : 'App updates', intro: '', items: paragraphs.slice(1).map((p) => ({ title: p.split('\n')[0].slice(0, 120), meta: date, url: arg('--url') || 'https://github.com/dirtymangotini-byte', text: p })) }],
      sources: arg('--url') ? [{ title, url: arg('--url'), source: 'Manual' }] : [],
      generated: 'manual',
    }
    writeFileSync(file, JSON.stringify(post, null, 2) + '\n')
    console.log(`Created ${file}`)
    if (!text) openEditor(file)
    JSON.parse(readFileSync(file, 'utf8'))
    buildBlog()
    console.log('Saved. Commit and push to publish.')
    return
  }

  console.log('Commands: list | edit YYYY-MM-DD | new [--date --title --kind --text --url] | remove YYYY-MM-DD')
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
