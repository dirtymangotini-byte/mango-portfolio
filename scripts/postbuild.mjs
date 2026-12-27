// Strips files the Sites uploader refuses (hidden files and source maps)
// from the build output, so `deploy.json` can point straight at dist/.
// Also writes a 404.html so GitHub Pages can serve the SPA on deep links.
import { copyFileSync, existsSync, readdirSync, rmSync, statSync } from 'node:fs'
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
if (existsSync(`${dist}/index.html`)) copyFileSync(`${dist}/index.html`, `${dist}/404.html`)
