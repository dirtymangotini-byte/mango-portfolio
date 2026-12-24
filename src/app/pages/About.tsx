import { ArrowUpRight } from 'lucide-react'

import { about, site } from '../../data/site'
import { Lines, Parallax, Reveal } from '../components/motion'
import { useMeta } from '../components/Meta'

export function About() {
  useMeta('About', about.lead)
  return (
    <article className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8 sm:pt-36">
      <Lines as="h1" className="font-display text-balance text-[clamp(44px,7.5vw,112px)]" lines={about.headline} />
      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
        <Reveal>
          <Parallax src="/images/mango-mark.svg" alt="Dirty Mangotini mark" className="aspect-[4/5] rounded-image bg-[#f0e4d6]" strength={6} />
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="link-draw inline-flex items-center gap-1 text-muted hover:text-fg">
                  {s.label}
                  <ArrowUpRight className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <div>
          <Reveal className="text-pretty text-[19px] leading-relaxed sm:text-[22px]">
            <p>{about.lead}</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-8 flex flex-col gap-5 text-[17px] leading-relaxed text-muted">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </Reveal>

          <Reveal delay={0.15} className="mt-14">
            <h2 className="text-[14px] text-muted">At a glance</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              {about.facts.map(([label, value]) => (
                <div key={label} className="grid gap-1 py-5 sm:grid-cols-[160px_1fr]">
                  <dt className="text-[14px] text-faint">{label}</dt>
                  <dd className="text-[16px]">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.2} className="mt-14 rounded-card bg-fg px-6 py-10 text-bg sm:px-10 sm:py-12">
            <p className="font-display text-balance text-[30px] leading-[1.05] sm:text-[42px]">Have a data problem, a dashboard or an app idea?</p>
            <a href={`mailto:${site.email}`} className="mt-6 inline-flex h-12 items-center gap-2 rounded-[14px] bg-bg px-5 text-[15px] font-medium text-fg transition-opacity hover:opacity-90">
              {site.email}
              <ArrowUpRight className="size-4" />
            </a>
          </Reveal>
        </div>
      </div>
    </article>
  )
}
