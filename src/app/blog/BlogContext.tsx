import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { bundled, sortNewest, type Post } from '../../data/blog'

interface BlogValue {
  posts: Post[]
  ready: boolean
}

const BlogContext = createContext<BlogValue>({ posts: sortNewest(bundled), ready: false })

// Starts with the posts bundled at build time, then asks the Worker for the
// newest public/blog/posts.json from the repository. A daily post appears here
// without a new site deploy.
export function BlogProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>(() => sortNewest(bundled))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let live = true
    fetch('/api/posts')
      .then((r): Promise<{ posts?: Post[] } | null> => (r.ok ? (r.json() as Promise<{ posts?: Post[] }>) : Promise.resolve(null)))
      .then((data) => {
        if (!live || !data?.posts?.length) return
        setPosts(sortNewest(data.posts))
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
