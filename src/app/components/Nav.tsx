import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { site } from '../../data/site'
import { cx } from '../lib/cx'

export function useLocalTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const tick = () => setTime(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: site.timezone }).format(new Date()))
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

export function Nav() {
  const time = useLocalTime()
  const location = useLocation()
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setHidden(y > last && y > 120)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setHidden(false)
  }, [location.pathname])

  const cls = ({ isActive }: { isActive: boolean }, to: string) =>
    cx('link-draw text-[14px] transition-colors', isActive || (to !== '/' && location.pathname.startsWith(to)) ? 'text-fg' : 'text-muted hover:text-fg')

  return (
    <header className={cx('fixed inset-x-0 top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]', hidden && '-translate-y-full')}>
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:px-8">
        <Link to="/" className="font-display text-[19px] leading-none tracking-[-0.03em]">
          Dirty Mango<span className="text-accent">tini</span>
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6">
          <NavLink to="/#work" className={({ isActive }) => cls({ isActive }, '/#work')}>
            Work
          </NavLink>
          <NavLink to="/blog" className={({ isActive }) => cls({ isActive }, '/blog')}>
            Blog
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => cls({ isActive }, '/about')}>
            About
          </NavLink>
          <a href={`mailto:${site.email}`} className="link-draw text-[14px] text-muted transition-colors hover:text-fg">
            Contact
          </a>
          <span className="hidden text-[13px] tabular-nums text-faint lg:inline">UK {time}</span>
        </nav>
      </div>
    </header>
  )
}
