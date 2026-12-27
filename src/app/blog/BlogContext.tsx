import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { bundled, sortNewest, type Post } from '../../data/blog'

interface BlogValue {
  posts: Post[]
  ready: boolean
}

const BlogContext = createContext<BlogValue>({ posts: sortNewest(bundled), ready: false })

export function BlogProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>(() => sortNewest(bundled))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let live = true
    fetch('https://raw.githubusercontent.com/dirtymangotini-byte/mango-portfolio/main/public/blog/posts.json')
      .then((r): Promise<Post[] | null> => (r.ok ? (r.json() as Promise<Post[]>) : Promise.resolve(null)))
      .catch(() => fetch('/blog/posts.json').then((r) => (r.ok ? r.json() : null)))
      .then((data) => {
        if (!live || !Array.isArray(data) || !data.length) return
        setPosts(sortNewest(data as Post[]))
      })
      .catch(() => undefined)
      .finally(() => live && setReady(true))
    return () => {
      live = false
    }
  }, [])

  const value = useMemo(() => ({ posts, ready }), [posts, ready])
  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>
}

export const useBlog = () => useContext(BlogContext)
