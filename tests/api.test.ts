import { expect, test } from 'bun:test'
import app from '../src/worker/index'

// The Worker calls the public GitHub file; in tests the request fails and the
// bundled posts are used instead.
const bundled = (await import('../src/data/blog')).bundled

test('posts API returns the bundled daily posts newest first', async () => {
  const response = await app.request('https://example.test/api/posts')
  expect(response.status).toBe(200)
  const body = (await response.json()) as { posts: { date: string; slug: string; title: string }[]; source: string }
  expect(body.posts.length).toBeGreaterThan(0)
  expect(body.posts.length).toBe(bundled.length)
  expect(body.posts[0].date >= body.posts[body.posts.length - 1].date).toBe(true)
})

test('RSS feed lists every post with a link and a date', async () => {
  const response = await app.request('https://example.test/rss.xml')
  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toContain('application/rss+xml')
  const xml = await response.text()
  expect(xml).toContain('<rss version="2.0"')
  expect(xml).toContain('https://example.test/blog/')
  expect(xml).toContain('<pubDate>')
})

test('sitemap and robots are served, unknown API routes return JSON 404', async () => {
  const sitemap = await app.request('https://example.test/sitemap.xml')
  expect(sitemap.status).toBe(200)
  expect(await sitemap.text()).toContain('/blog/')
  const robots = await app.request('https://example.test/robots.txt')
  expect(await robots.text()).toContain('Sitemap:')
  const missing = await app.request('https://example.test/api/missing')
  expect(missing.status).toBe(404)
  expect(((await missing.json()) as { error: string }).error).toBeString()
})

test('health check answers', async () => {
  const response = await app.request('https://example.test/api/health')
  expect(response.status).toBe(200)
  expect(((await response.json()) as { ok: boolean }).ok).toBe(true)
})
