import { motion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, Code2 } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'

import { bySlug, projects } from '../../data/site'
import { Lines, Parallax, Reveal } from '../components/motion'
import { useMeta } from '../components/Meta'

const ease = [0.22, 1, 0.36, 1] as const

export function Work() {
  const { slug } = useParams()
  const project = slug ? bySlug(slug) : undefined
  useMeta(project ? project.title : 'Project', project?.summary)
  if (!project) return <Navigate to="/" replace />
  const index = projects.findIndex((p) => p.slug === project.slug)
  const next = projects[(index + 1) % projects.length]

  return (
    <article className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-36">
      <Link to="/#work" className="inline-flex h-9 items-center gap-1.5 text-[14px] text-muted transition-colors hover:text-fg">
        <ArrowLeft className="size-4" />
        All work
      </Link>

      <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <Lines as="h1" className="font-display text-[clamp(48px,9vw,140px)]" lines={[project.title]} />
        <Reveal delay={0.2} className="max-w-md text-pretty text-[17px] leading-relaxed text-muted lg:pb-4">
          {project.summary}
        </Reveal>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.2, ease }}
        className="mt-12 overflow-hidden rounded-[32px]"
        style={{ background: project.tint }}
      >
        <Parallax src={project.cover} alt={`${project.title} cover`} className="aspect-[16/10] sm:aspect-[16/8]" strength={5} />
      </motion.div>

      {project.screenshots && project.screenshots.length > 0 ? (
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {project.screenshots.map((src, i) => (
            <div key={src} className="overflow-hidden rounded-[24px]" style={{ background: project.tint }}>
              <img src={src} alt={`${project.title} screenshot ${i + 1}`} className="size-full object-cover" />
            </div>
          ))}
        </div>
      ) : (
        <Reveal delay={0.15} className="mt-10 rounded-card border border-line bg-surface-2 px-6 py-5 text-[15px] text-muted">
          No screenshots are included for this project yet. It runs on a device or inside another app, so a screenshot needs that environment. The cover above is the project mark, not a screenshot.
        </Reveal>
      )}

      <div className="mt-16 grid gap-12 lg:grid-cols-[320px_1fr] lg:gap-24">
        <Reveal>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 text-[14px] lg:grid-cols-1">
            {[
              ['Type', project.category],
              ['Year', project.year],
              ['Stack', project.stack.join(', ')],
              ['Source', 'Public GitHub repository'],
            ].map(([label, value]) => (
              <div key={label} className="border-t border-line pt-3">
                <dt className="text-muted">{label}</dt>
                <dd className="mt-1 text-fg">{value}</dd>
              </div>
            ))}
            <div className="col-span-2 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-4 lg:col-span-1">
              <a href={project.live} target="_blank" rel="noreferrer" className="link-draw inline-flex items-center gap-1 font-medium">
                Live site
                <ArrowUpRight className="size-4" />
              </a>
              <a href={project.repo} target="_blank" rel="noreferrer" className="link-draw inline-flex items-center gap-1 text-muted hover:text-fg">
                <Code2 className="size-4" />
                Repository
              </a>
            </div>
          </dl>
        </Reveal>
        <div className="max-w-2xl">
          {project.body.map((paragraph, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <p className={`text-pretty leading-relaxed text-fg/90 ${i === 0 ? 'font-display text-[28px] leading-[1.2] sm:text-[36px]' : 'mt-6 text-[17px] text-muted'}`}>{paragraph}</p>
            </Reveal>
          ))}
        </div>
      </div>

      <Link to={`/work/${next.slug}`} className="group mt-28 block border-t border-line pt-10">
        <p className="text-[14px] text-muted">Next project</p>
        <div className="mt-3 flex items-end justify-between gap-6">
          <h2 className="font-display text-[clamp(40px,7vw,110px)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3">{next.title}</h2>
          <span className="image-frame hidden aspect-[4/3] w-[240px] shrink-0 rounded-[20px] sm:block" style={{ background: next.tint }}>
            <img src={next.cover} alt="" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
          </span>
        </div>
      </Link>
    </article>
  )
}
