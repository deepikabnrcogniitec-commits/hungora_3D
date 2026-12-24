import { useEffect, useRef, useState } from 'react'
import Wordmark from './Wordmark'
import Mark from '../shell/Mark'
import { pageHref } from '../lib/links'
import { IconCalendar } from './Icons'

const links = [
  { label: 'About us', href: '#about' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Grow with Hungora', href: '/grow-with-hungora' },
  { label: 'Platform Features', href: '/platform-features' },
  { label: 'Contact', href: '/contact' },
  { label: 'Get the app', href: '#download' },
]

/** `onHome` is false on the other pages, where #anchors have to point back at the home page. */
export default function Navbar({ onHome = true }: { onHome?: boolean }) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      setSolid(h.scrollTop > 40)
      const max = h.scrollHeight - h.clientHeight
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const items = links.map((l) => (
    <a key={l.href} href={pageHref(l.href, onHome)} aria-current={l.href === window.location.pathname ? 'page' : undefined} onClick={() => setOpen(false)}>
      {l.label}
    </a>
  ))

  return (
    <header className={`nav ${solid ? 'nav--solid' : ''} ${open ? 'nav--open' : ''}`}>
      <div className="nav__inner">
        <a href={pageHref('#top', onHome)} className="nav__brand" aria-label="Hungora home">
          <Mark />
          <Wordmark />
        </a>
        <nav className="nav__links" aria-label="Main">
          {items}
        </nav>
        <a href="/bookings" className="nav__mine" aria-label="My bookings" title="My bookings">
          <IconCalendar size={22} />
        </a>
        <a href="/restaurants" className="btn btn-primary">
          Find a table
        </a>
        <button type="button" className="nav__burger" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open}>
          <span />
          <span />
        </button>
      </div>
      <div className="nav__progress" ref={bar} aria-hidden="true" />
      {open && (
        <nav className="nav__menu" aria-label="Menu">
          {items}
          <a href="/bookings">My bookings</a>
          <a href="/restaurants" className="btn btn-primary">
            Find a table
          </a>
        </nav>
      )}
    </header>
  )
}
