import { ArrowUpRight, Code2, Mail } from 'lucide-react'

import { site } from '../../data/site'
import { Lines, Magnetic, Reveal } from './motion'
import { useLocalTime } from './Nav'

export function Footer() {
  const time = useLocalTime()

  return (
    <footer id="contact" className="mt-28 border-t border-line sm:mt-40">
      <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-24">
          <div>
            <Lines as="h2" className="font-display text-[clamp(44px,8vw,116px)]" lines={['Let’s build', <>something <span className="text-accent">useful</span></>]} />
            <Reveal delay={0.2} className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Magnetic>
                <a href={`mailto:${site.email}`} className="inline-flex min-h-14 max-w-full items-center gap-2 rounded-[16px] bg-fg px-5 text-[15px] font-medium text-bg transition-colors hover:bg-[#2b2925] sm:px-7 sm:text-[16px]">
                  <Mail className="size-4 shrink-0" />
                  <span className="truncate">{site.email}</span>
                  <ArrowUpRight className="size-4 shrink-0" />
                </a>
              </Magnetic>
              <p className="text-[14px] text-muted">Open to data, dashboard and app work.</p>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="flex flex-col justify-end gap-6">
            <p className="max-w-md text-pretty text-[17px] leading-relaxed text-muted">
              Tell me what you need to collect, analyse, show or ship. A short email with the goal and the deadline is enough to start.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={`mailto:${site.email}`} className="inline-flex h-12 items-center gap-2 rounded-[14px] border border-fg px-5 text-[15px] font-medium transition-colors hover:bg-fg hover:text-bg">
                Email Mango
                <ArrowUpRight className="size-4" />
              </a>
              <a href={site.github} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-[14px] border border-line-strong px-5 text-[15px] font-medium transition-colors hover:border-fg">
                <Code2 className="size-4" />
                dirtymangotini-byte
              </a>
            </div>
          </Reveal>
        </div>

        <div className="mt-24 grid gap-6 border-t border-line pt-8 text-[14px] sm:grid-cols-3">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="link-draw text-muted transition-colors hover:text-fg">
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href="/rss.xml" className="link-draw text-muted transition-colors hover:text-fg">
                RSS
              </a>
            </li>
          </ul>
          <p className="text-faint sm:text-center">UK time {time}</p>
          <p className="text-faint sm:text-right">© {new Date().getFullYear()} {site.name}</p>
        </div>
      </div>
    </footer>
  )
}
