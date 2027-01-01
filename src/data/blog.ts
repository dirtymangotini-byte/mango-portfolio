// Blog types and helpers. Posts come from content/posts/*.json through
// scripts/build-blog.mjs. The live Worker can replace the bundled list with
// the newest public/blog/posts.json from the GitHub repository.

import { bundledPosts } from './posts.generated'

export interface PostItem {
  title: string
  meta: string
  url: string
  source?: string
  text?: string
  note?: string
  bullets?: string[]
}

export interface PostSection {
  heading: string
  intro?: string
  items: PostItem[]
}

export interface PostSource {
  title: string
  url: string
  source?: string
  feed?: string
}

export interface PostImage {
  src: string
  alt: string
  caption?: string
}

export interface Post {
  slug: string
  date: string
  title: string
  dek: string
  kind: 'mixed' | 'updates' | 'ai' | 'notes' | 'product'
  intro: string
  // Synthesised article paragraphs (markdown inline links allowed). Used for
  // the daily AI watch post. Empty/absent for release-note style posts.
  article?: string[]
  // Optional figures shown after the article paragraphs.
  images?: PostImage[]
  sections: PostSection[]
  sources: PostSource[]
  generated: 'auto' | 'manual'
  model?: string
  synthesis?: 'model' | 'rule-based' | 'hand-written'
}

export const bundled = bundledPosts

export const kindLabel = (kind: Post['kind']) =>
  kind === 'updates' ? 'App updates' : kind === 'ai' ? 'AI' : kind === 'mixed' ? 'App updates + AI' : kind === 'product' ? 'Product update' : 'Note'

export const kindTone = (kind: Post['kind']) =>
  kind === 'ai' ? 'bg-accent-soft text-accent' : kind === 'updates' ? 'bg-pine text-bg' : kind === 'mixed' ? 'bg-fg text-bg' : kind === 'product' ? 'bg-accent text-bg' : 'bg-surface-2 text-muted'

export function longDate(ymd: string) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ymd}T12:00:00Z`))
}

export function shortDate(ymd: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ymd}T12:00:00Z`))
}

export function readMinutes(post: Post) {
  const words = [post.title, post.dek, post.intro, ...(post.article || []), ...post.sections.flatMap((s) => [s.heading, s.intro || '', ...s.items.flatMap((i) => [i.title, i.meta, i.text || '', i.note || '', ...(i.bullets || [])])])]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

export const sortNewest = (posts: Post[]) => [...posts].sort((a, b) => (a.date < b.date ? 1 : -1))
