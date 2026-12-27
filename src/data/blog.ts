import type { ReactNode } from 'react'

export type PostKind = 'ai' | 'product' | 'notes'

export interface PostItem {
  title: string
  meta?: string
  url?: string
  source?: string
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

export interface Post {
  slug: string
  date: string
  title: string
  dek: string
  kind: PostKind
  intro?: string
  article?: string[]
  sections?: PostSection[]
  sources?: PostSource[]
  generated?: 'auto' | 'manual'
  model?: string
  synthesis?: 'model' | 'rule-based' | 'none'
  window?: { from: string; to: string }
  readMinutes?: number
}

export const POSTS: Post[] = []