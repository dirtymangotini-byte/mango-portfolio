import { ArrowUpRight, Rss } from 'lucide-react'
import { useSearchParams, Link } from 'react-router'

import { useBlog } from '../blog/BlogContext'
import { kindLabel, kindTone, readMinutes, shortDate, type Post } from '../../data/blog'
import { Lines, Reveal } from '../components/motion'
import { useMeta } from '../components/Meta'
import { cx } from '../lib/cx'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'updates', label: 'App updates' },
  { id: 'product', label: 'Product' },
  { id: 'ai', label: 'AI' },
  { id: 'notes', label: 'Notes' },
] as const

function matches(post: Post, tab: string) {
  if (tab === 'all') return true
  if (tab === 'updates') return post.kind === 'updates' || post.kind === 'mixed'
  if (tab === 'product') return post.kind === 'product'
  if (tab === 'ai') return post.kind === 'ai' || post.kind === 'mixed'
  return post.kind === 'notes'
}

export function BlogIndex() {
  useMeta('Dev log', 'Dev logs from building Mango\'s projects and each release. Every item links to its source.')
  const { posts } = useBlog()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.id === params.get('kind')) ? (params.get('kind') as string) : 'all'
  const filtered = posts.filter((p) => matches(p, tab))
  const [lead, ...rest] = filtered

  const setTab = (id: string) => {
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('kind')
    else next.set('kind', id)
    setParams(next, { replace: true })
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-36">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <Lines as="h1" className="font-display text-[clamp(52px,10vw,150px)]" lines={['Dev log']} />
        <Reveal delay={0.2} className="max-w-md text-pretty text-[17px] leading-relaxed text-muted lg:pb-3">
          One post a day about AI and new versions of Mango’s apps. Every item links to the release or the original article.
        </Reveal>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Post type">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                'h-10 rounded-full border px-4 text-[14px] transition-colors',
                tab === t.id ? 'border-fg bg-fg text-bg' : 'border-line-strong text-muted hover:border-fg hover:text-fg',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <a href="/rss.xml" className="link-draw inline-flex items-center gap-1.5 text-[14px] font-medium">
          <Rss className="size-4" />
          RSS feed
        </a>
      </div>

      {!filtered.length ? (
        <div className="mt-16 rounded-card border border-line bg-surface p-8 text-center">
          <p className="font-display text-[32px]">No posts here yet</p>
          <p className="mt-2 text-[15px] text-muted">Try another tab. New posts are added every morning.</p>
        </div>
      ) : (
        <>
          <Reveal className="mt-10">
            <Link to={`/blog/${lead.slug}`} className="group grid gap-8 rounded-[32px] border border-line bg-surface p-6 transition-colors hover:border-line-strong sm:p-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-[13px] text-muted">
                  <span className={cx('rounded-full px-2.5 py-1 text-[12px] font-medium', kindTone(lead.kind))}>{kindLabel(lead.kind)}</span>
                  <span>{shortDate(lead.date)}</span>
                  <span className="text-faint">·</span>
                  <span>{readMinutes(lead)} min read</span>
                </div>
                <h2 className="font-display mt-5 text-balance text-[36px] leading-[1.02] transition-colors group-hover:text-accent sm:text-[52px] lg:text-[60px]">{lead.title}</h2>
                <span className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-medium">
                  Read today’s post
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              <div className="rounded-card bg-bg p-6">
                <p className="text-pretty text-[17px] leading-relaxed text-fg/85">{lead.dek}</p>
                {lead.sections.length > 0 && !(lead.article && lead.article.length) && (
                  <ul className="mt-5 space-y-2 border-t border-line pt-4 text-[14px] text-muted">
                    {lead.sections.map((s) => (
                      <li key={s.heading} className="flex items-center justify-between gap-3">
                        <span>{s.heading}</span>
                        <span className="tabular-nums text-faint">{s.items.length} items</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Link>
          </Reveal>

          {rest.length > 0 && (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post, i) => (
                <Reveal key={post.slug} delay={Math.min(i, 5) * 0.05}>
                  <PostCard post={post} />
                </Reveal>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function PostCard({ post }: { post: Post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group flex h-full flex-col rounded-card border border-line bg-bg p-6 transition-colors hover:border-line-strong hover:bg-surface">
      <div className="flex flex-wrap items-center gap-3 text-[13px] text-muted">
        <span className={cx('rounded-full px-2.5 py-1 text-[12px] font-medium', kindTone(post.kind))}>{kindLabel(post.kind)}</span>
        <span>{shortDate(post.date)}</span>
      </div>
      <h2 className="font-display mt-4 text-balance text-[28px] leading-[1.05] transition-colors group-hover:text-accent">{post.title}</h2>
      <p className="mt-3 line-clamp-4 text-[15px] leading-relaxed text-muted">{post.dek}</p>
      <span className="mt-auto inline-flex items-center gap-1 pt-5 text-[14px] font-medium">
        Read post · {readMinutes(post)} min
        <ArrowUpRight className="size-4" />
      </span>
    </Link>
  )
}
