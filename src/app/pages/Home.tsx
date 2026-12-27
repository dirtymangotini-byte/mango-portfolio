import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Code2, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { useBlog } from '../blog/BlogContext'
import { GITHUB, about, moreRepos, projects, services, site } from '../../data/site'
import { kindLabel } from '../../data/blog'
import { Lines, Parallax, Reveal } from '../components/motion'
import { WorkCard } from '../components/WorkCard'
import { cx } from '../lib/cx'
import { useMeta } from '../components/Meta'

const ease = [0.22, 1, 0.36, 1] as const

export function Home() {
  useMeta('', 'Dirty Mangotini (Mango) builds data pipelines, dashboards and apps in Python, React and Kotlin. Portfolio, live sites and a daily blog.')
  const { posts } = useBlog()
  const latest = posts.slice(0, 3)

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden ambient">
        <HeroField />
        <div className="relative mx-auto w-full max-w-[1400px] px-5 pb-10 pt-28 sm:px-8 sm:pb-14">
          <Reveal className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] uppercase tracking-[0.12em] text-muted">
            <span className="round size-2 rounded-full bg-accent" />
            {site.role} · {site.location}
          </Reveal>
          <h1 className="font-display text-[clamp(64px,13.5vw,210px)]">
            {site.name.split(' ').map((word, i) => (
              <span key={word} className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                <motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.25 + i * 0.12, ease }}>
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }} className="mt-10 flex flex-col gap-6 border-t border-fg/15 pt-6 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-lg text-pretty text-[17px] leading-relaxed text-fg/80 sm:text-[19px]">{site.intro}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#work" className="inline-flex h-12 items-center gap-2 rounded-[14px] bg-fg px-5 text-[15px] font-medium text-bg transition-colors hover:bg-[#2b2925]">
                See the work
                <ArrowRight className="size-4" />
              </a>
              <Link to="/blog" className="inline-flex h-12 items-center gap-2 rounded-[14px] border border-fg/25 px-5 text-[15px] font-medium transition-colors hover:bg-fg hover:text-bg">
                Read the daily blog
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-line py-5" aria-hidden>
        <ul className="font-display flex w-max animate-marquee items-center gap-10 whitespace-nowrap text-[26px] text-fg/70 sm:text-[36px]">
          {[...site.marquee, ...site.marquee].map((item, i) => (
            <li key={i} className="flex items-center gap-10">
              {item}
              <span className="round size-2 rounded-full bg-accent" />
            </li>
          ))}
        </ul>
      </div>

      {/* Work */}
      <section id="work" className="mx-auto max-w-[1400px] scroll-mt-20 px-5 pt-20 sm:px-8 sm:pt-28">
        <div className="flex items-end justify-between gap-6">
          <Lines as="h2" className="font-display text-[44px] sm:text-[64px]" lines={['Live sites']} />
          <Reveal className="hidden max-w-[260px] pb-2 text-right text-[14px] text-muted sm:block">{projects.length} public GitHub Pages sites, with a live link and their source.</Reveal>
        </div>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:hidden">Every public GitHub Pages site, with a live link and its source.</p>
        <div className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:gap-x-8 lg:gap-y-20">
          {projects.map((p, i) => (
            <WorkCard key={p.slug} project={p} index={i} />
          ))}
        </div>
      </section>

      {/* About teaser */}
      <section className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-40">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <Reveal>
            <Parallax src="/images/mango-mark.svg" alt="Dirty Mangotini mark" className="aspect-[4/5] max-w-[420px] rounded-image bg-[#f0e4d6]" strength={6} />
          </Reveal>
          <div className="flex flex-col justify-center">
            <Lines as="h2" className="font-display text-balance text-[40px] sm:text-[56px] lg:text-[64px]" lines={about.headline} />
            <Reveal delay={0.2} className="mt-8 max-w-xl text-pretty text-[17px] leading-relaxed text-muted">
              <p>{about.lead}</p>
              <p className="mt-4">From public data sources to a FastAPI service, a React dashboard or an Android app. Each project below links to the code.</p>
            </Reveal>
            <Reveal delay={0.3} className="mt-8">
              <Link to="/about" className="link-draw inline-flex items-center gap-1.5 text-[15px] font-medium">
                More about me
                <ArrowUpRight className="size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-40">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div>
            <Lines as="h2" className="font-display text-[40px] sm:text-[56px]" lines={['What I do']} />
            <Reveal delay={0.1} className="mt-4 max-w-xs text-[15px] text-muted">
              Four areas of work. Most projects use two or three.
            </Reveal>
          </div>
          <Services />
        </div>
      </section>

      {/* Latest from the blog */}
      <section className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-40">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Lines as="h2" className="font-display text-[40px] sm:text-[56px]" lines={['Daily blog']} />
          <Reveal className="pb-1">
            <Link to="/blog" className="link-draw inline-flex items-center gap-1.5 text-[15px] font-medium">
              All posts and RSS
              <ArrowUpRight className="size-4" />
            </Link>
          </Reveal>
        </div>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">One post a day about AI and new app releases. Every item links to its source.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {latest.map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.06}>
              <Link to={`/blog/${post.slug}`} className="group flex h-full flex-col rounded-card glass p-6 transition-colors hover:border-line-strong">
                <div className="flex items-center justify-between gap-3 text-[13px] text-muted">
                  <span>{new Date(`${post.date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</span>
                  <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[12px]">{kindLabel(post.kind)}</span>
                </div>
                <h3 className="font-display mt-4 text-[26px] leading-[1.05] transition-colors group-hover:text-accent">{post.title}</h3>
                <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted">{post.dek}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-[14px] font-medium">
                  Read post
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Also on GitHub */}
      <section className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-40">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div>
            <Lines as="h2" className="font-display text-[40px] sm:text-[56px]" lines={['Also on GitHub']} />
            <Reveal delay={0.1} className="mt-4 max-w-xs text-[15px] text-muted">
              Public repositories that are not GitHub Pages sites: Android apps, data pipelines and browser extensions.
            </Reveal>
            <Reveal delay={0.15} className="mt-6">
              <a href={GITHUB} target="_blank" rel="noreferrer" className="link-draw inline-flex items-center gap-1.5 text-[15px] font-medium">
                <Code2 className="size-4" />
                All repositories
              </a>
            </Reveal>
          </div>
          <ul className="border-t border-line">
            {moreRepos.map((r) => (
              <li key={r.name} className="border-b border-line">
                <a href={r.href} target="_blank" rel="noreferrer" className="group grid gap-2 py-6 sm:grid-cols-[minmax(0,220px)_1fr_auto] sm:gap-6">
                  <span>
                    <span className="font-display block text-[24px] leading-[1.05] transition-colors group-hover:text-accent">{r.title}</span>
                    <span className="mt-1 block text-[13px] text-faint">{r.stack}</span>
                  </span>
                  <span className="text-[15px] leading-relaxed text-muted">{r.description}</span>
                  <span className="hidden size-10 place-items-center self-center rounded-[12px] border border-line-strong transition-colors group-hover:border-fg group-hover:bg-fg group-hover:text-bg sm:grid">
                    <ArrowUpRight className="size-4" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

// Slow colour fields behind the hero: mango, coral and a cool violet, blurred
// and drifting, fading into the paper. The grain keeps it from reading flat.
function HeroField() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_60%,transparent_96%)]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, ease }} className="absolute inset-0">
        <div className="round absolute -top-[22%] right-[-10%] h-[90%] w-[68%] animate-drift-a rounded-full bg-[radial-gradient(closest-side,rgb(255_122_26/0.72),transparent)] blur-3xl" />
        <div className="round absolute -top-[10%] left-[-12%] h-[80%] w-[62%] animate-drift-b rounded-full bg-[radial-gradient(closest-side,rgb(255_196_86/0.68),transparent)] blur-3xl" />
        <div className="round absolute top-[22%] left-[30%] h-[70%] w-[56%] animate-drift-c rounded-full bg-[radial-gradient(closest-side,rgb(255_90_61/0.55),transparent)] blur-3xl" />
        <div className="round absolute top-[42%] right-[10%] h-[52%] w-[42%] animate-drift-b rounded-full bg-[radial-gradient(closest-side,rgb(47_90_72/0.4),transparent)] blur-3xl" />
      </motion.div>
      <div className="grain absolute inset-0" />
    </div>
  )
}

function Services() {
  const [open, setOpen] = useState(0)
  return (
    <ul className="border-t border-line">
      {services.map((s, i) => {
        const isOpen = open === i
        return (
          <li key={s.title} className="border-b border-line">
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)} className="group flex w-full items-center gap-4 py-6 text-left sm:gap-6 sm:py-7">
              <span className="w-8 shrink-0 text-[14px] tabular-nums text-faint sm:w-10">0{i + 1}</span>
              <span className={cx('font-display flex-1 text-[28px] transition-colors sm:text-[44px]', isOpen ? 'text-fg' : 'text-fg/60 group-hover:text-fg')}>{s.title}</span>
              <span className={cx('grid size-10 shrink-0 place-items-center rounded-[12px] border border-line-strong transition-colors duration-300', isOpen && 'border-fg bg-fg text-bg')}>
                <Plus className={cx('size-4 transition-transform duration-500', isOpen && 'rotate-45')} />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }} className="overflow-hidden">
                  <p className="max-w-xl pb-8 pl-12 text-pretty text-[16px] leading-relaxed text-muted sm:pl-16">{s.body}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}