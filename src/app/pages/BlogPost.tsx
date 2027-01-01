import { ArrowLeft, ArrowUpRight, Check, Clock, Link2, Rss } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'

import { useBlog } from '../blog/BlogContext'
import { kindLabel, kindTone, longDate, readMinutes, shortDate, type Post } from '../../data/blog'
import { Reveal } from '../components/motion'
import { useMeta } from '../components/Meta'
import { cx } from '../lib/cx'

export function BlogPost() {
  const { slug = '' } = useParams()
  const { posts, ready } = useBlog()
  const post = posts.find((p) => p.slug === slug)
  if (!post) {
    if (!ready) return <div className="mx-auto min-h-[60svh] max-w-[1400px] px-5 pt-36 sm:px-8" />
    return <Navigate to="/blog" replace />
  }
  return <PostView key={post.slug} post={post} posts={posts} />
}

function PostView({ post, posts }: { post: Post; posts: Post[] }) {
  useMeta(post.title, post.dek)
  const bodyRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = bodyRef.current
        if (!el) return
        const r = el.getBoundingClientRect()
        setProgress(Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / Math.max(1, r.height))))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const index = posts.findIndex((p) => p.slug === post.slug)
  const older = posts[index + 1]
  const newer = posts[index - 1]
  const headings = post.sections.map((s) => s.heading)

  return (
    <article className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-36">
      <div className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent" aria-hidden>
        <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>

      <Link to="/blog" className="inline-flex h-9 items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg">
        <ArrowLeft className="size-4" />
        All posts
      </Link>

      <header className="mt-8 border-b border-line pb-10">
        <div className="flex flex-wrap items-center gap-3 text-[13.5px] text-muted">
          <span className={cx('rounded-full px-3 py-1 text-[12.5px] font-medium', kindTone(post.kind))}>{kindLabel(post.kind)}</span>
          <time dateTime={post.date}>{longDate(post.date)}</time>
          <span className="text-faint">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {readMinutes(post)} min read
          </span>
        </div>
        <h1 className="font-display mt-6 max-w-5xl text-balance text-[clamp(40px,7.5vw,104px)]">{post.title}</h1>
        <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <p className="max-w-2xl text-pretty text-[18px] leading-relaxed text-muted sm:text-[20px]">{post.dek}</p>
          <button type="button" onClick={copy} className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-[14px] border border-line-strong px-4 text-[14px] font-medium transition-colors hover:border-fg hover:bg-fg hover:text-bg">
            {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
            {copied ? 'Link copied' : 'Copy link'}
          </button>
        </div>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            {headings.length > 0 && (
              <>
                <p className="text-[13px] uppercase tracking-[0.12em] text-faint">In this post</p>
                <ul className="mt-4 space-y-2 border-l border-line pl-4 text-[14px]">
                  {headings.map((h) => (
                    <li key={h}>
                      <a href={`#${slugify(h)}`} className="text-muted transition-colors hover:text-fg">
                        {h}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="#sources" className="text-muted transition-colors hover:text-fg">
                      Sources
                    </a>
                  </li>
                </ul>
              </>
            )}
            <p className="mt-8 text-[13px] leading-relaxed text-faint">
              {post.generated === 'auto' ? 'Written from the project\'s release notes and changelog.' : 'Written by Mango.'}
            </p>
          </div>
        </aside>

        <div ref={bodyRef} className="min-w-0 max-w-3xl">
          {post.intro && (
            <Reveal>
              <p className="text-pretty font-display text-[26px] leading-[1.25] sm:text-[32px]">{post.intro}</p>
            </Reveal>
          )}

          {post.article && post.article.length > 0 && (
            <div className="mt-10 space-y-6">
              {post.article.map((para, i) => (
                <Reveal key={i}>
                  <p className="text-pretty text-[17px] leading-relaxed text-fg/90 sm:text-[18px]">{renderInline(para)}</p>
                </Reveal>
              ))}
            </div>
          )}

          {post.images && post.images.length > 0 && (
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {post.images.map((image) => (
                <figure key={image.src} className="rounded-card border border-line bg-surface p-3">
                  <a href={image.src} target="_blank" rel="noreferrer" className="block">
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading="lazy"
                      decoding="async"
                      className="mx-auto w-full max-w-[320px] rounded-[10px] border border-line"
                    />
                  </a>
                  {image.caption && <figcaption className="mt-3 text-center text-[13.5px] leading-relaxed text-muted">{image.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}

          {post.sections.map((section) => (
            <section key={section.heading} className="mt-14">
              <h2 id={slugify(section.heading)} className="font-display scroll-mt-24 text-[36px] sm:text-[46px]">
                {section.heading}
              </h2>
              {section.intro && <p className="mt-3 text-[15px] leading-relaxed text-muted">{section.intro}</p>}
              <ul className="mt-6 space-y-4">
                {section.items.map((item) => (
                  <li key={item.url} className="rounded-card border border-line bg-surface p-5 sm:p-6">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px] text-muted">
                      {item.source && <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[12px]">{item.source}</span>}
                      <span>{item.meta}</span>
                    </div>
                    <h3 className="mt-3 text-[20px] font-semibold leading-snug tracking-[-0.01em] sm:text-[22px]">
                      <a href={item.url} target="_blank" rel="noreferrer" className="link-draw decoration-accent/40">
                        {item.title}
                        <ArrowUpRight className="ml-1 inline size-4 -translate-y-px text-muted" />
                      </a>
                    </h3>
                    {item.note && <p className="mt-2 text-pretty text-[16px] leading-relaxed text-fg/90">{item.note}</p>}
                    {item.text && <p className="mt-2 text-pretty text-[15.5px] leading-relaxed text-muted">{item.text}</p>}
                    {item.bullets && item.bullets.length > 0 && (
                      <ul className="mt-4 space-y-2 border-t border-line pt-4">
                        {item.bullets.map((b, i) => (
                          <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-fg/85">
                            <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-accent" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {post.sections.length === 0 && !(post.article && post.article.length) && (
            <div className="mt-10 rounded-card border border-line bg-surface p-6 text-[16px] leading-relaxed text-muted">
              No new releases and no new AI items were found in the public sources for this date. The post stays short instead of filling the space.
            </div>
          )}

          <section id="sources" className="mt-16 scroll-mt-24 border-t border-line pt-8">
            <h2 className="font-display text-[32px]">Sources</h2>
            <p className="mt-2 text-[14px] text-muted">Every link used for this post, in the order it appears.</p>
            {post.sources.length ? (
              <ol className="mt-5 divide-y divide-line border-y border-line text-[14.5px]">
                {post.sources.map((s, i) => (
                  <li key={`${s.url}-${i}`} className="flex items-start justify-between gap-4 py-3">
                    <a href={s.url} target="_blank" rel="noreferrer" className="link-draw inline-flex items-start gap-1.5 text-fg/90">
                      <span>{s.title}</span>
                      <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-muted" />
                    </a>
                    {s.source && <span className="shrink-0 text-right text-[13px] text-faint">{s.source}</span>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-[15px] text-muted">No external sources were used for this post.</p>
            )}
            <a href="/rss.xml" className="link-draw mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium">
              <Rss className="size-4" />
              Subscribe by RSS
            </a>
          </section>

          {(older || newer) && (
            <nav className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2" aria-label="More posts">
              {older ? (
                <Link to={`/blog/${older.slug}`} className="group rounded-card border border-line p-5 transition-colors hover:border-line-strong hover:bg-surface">
                  <span className="text-[13px] text-muted">Older post</span>
                  <span className="font-display mt-2 block text-[24px] leading-[1.05] group-hover:text-accent">{older.date}</span>
                  <span className="mt-2 block text-[14px] text-muted">{shortDate(older.date)}</span>
                </Link>
              ) : (
                <span />
              )}
              {newer && (
                <Link to={`/blog/${newer.slug}`} className="group rounded-card border border-line p-5 text-right transition-colors hover:border-line-strong hover:bg-surface">
                  <span className="text-[13px] text-muted">Newer post</span>
                  <span className="font-display mt-2 block text-[24px] leading-[1.05] group-hover:text-accent">{newer.date}</span>
                  <span className="mt-2 block text-[14px] text-muted">{shortDate(newer.date)}</span>
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </article>
  )
}

function renderInline(text: string) {
  const parts = String(text).split(/(\[[^\]]+\]\([^)]+\))/g)
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (m) {
      return (
        <a key={i} href={m[2]} target="_blank" rel="noreferrer" className="link-draw decoration-accent/40">
          {m[1]}
        </a>
      )
    }
    return part
  })
}

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
