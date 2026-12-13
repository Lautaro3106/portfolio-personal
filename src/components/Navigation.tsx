import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { schedule as enqueue, cancel } from '../effects/ticker'
import { ArrowUpRight, Menu, TerminalSquare, X } from 'lucide-react'
import { editorialEffects } from '../config/effects'
import { profile } from '../config/portfolio'
import { BrandMark } from './BrandMark'

const sectionLinks = [
  ['inicio', 'Inicio'],
  ['perfil', 'Sobre mí'],
  ['proyectos', 'Proyectos'],
  ['stack', 'Stack'],
  ['contacto', 'Contacto'],
] as const
const sectionIds = sectionLinks.map(([id]) => id)

export function Navigation({ openTerminal }: { openTerminal: () => void }) {
  const [active, setActive] = useState('inicio')
  const [expanded, setExpanded] = useState(false)
  const [tooltipDismissed, setTooltipDismissed] = useState(false)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const firstMenuLink = useRef<HTMLAnchorElement>(null)
  const progressBar = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (expanded && menuToggle.current?.offsetWidth) firstMenuLink.current?.focus()
  }, [expanded])

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).reverse()
    const bar = progressBar.current
    let tops: number[] = []
    let max = 0
    const update = () => {
      if (!tops.length) {
        max = document.documentElement.scrollHeight - innerHeight
        tops = sections.map(section => section ? section.getBoundingClientRect().top + scrollY : Infinity)
      }
      const progress = max > 0 ? scrollY / max : 0
      const current = sections[tops.findIndex(top => top < scrollY + innerHeight * .36)]
      setActive(progress >= 0.99 ? 'contacto' : current?.id ?? 'inicio')
      bar?.style.setProperty('--scroll-progress', String(progress))
    }
    const schedule = () => enqueue(update)
    const measure = () => { tops = []; schedule() }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    for (const section of sections) if (section) observer.observe(section)
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancel(update)
      window.removeEventListener('scroll', schedule)
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <header className="site-header"
      onBlur={(event) => {
        if (expanded && !event.currentTarget.contains(event.relatedTarget)) setExpanded(false)
      }}
      onKeyDown={(event) => {
        const toggle = menuToggle.current
        if (event.key !== 'Escape' || !expanded || !toggle?.offsetWidth) return
        event.preventDefault()
        setExpanded(false)
        toggle.focus()
      }}>
      <div className="header-inner wrap">
        <a className="brand-link" href="#inicio" aria-label={profile.name + ', inicio'} onClick={() => setExpanded(false)}>
          <BrandMark className="brand-mark" />

        </a>
        <nav id="site-nav" aria-label="Navegación principal" className={expanded ? 'nav-open' : undefined}>
          {sectionLinks.map(([id, label], index) => (
            <a key={id} ref={index === 0 ? firstMenuLink : undefined} href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={() => setExpanded(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <div className="terminal-trigger" onPointerEnter={() => setTooltipDismissed(false)}>
            <button
              type="button"
              className="icon-button"
              aria-label="Abrir terminal"
              aria-describedby="terminal-tooltip"
              aria-haspopup="dialog"
              onBlur={() => setTooltipDismissed(false)}
              onKeyDown={(event) => { if (event.key === 'Escape') setTooltipDismissed(true) }}
              onClick={() => { setTooltipDismissed(true); setExpanded(false); openTerminal() }}
            >
              <TerminalSquare size={19} aria-hidden="true" />
            </button>
            <span id="terminal-tooltip" className="terminal-tooltip" role="tooltip" data-dismissed={tooltipDismissed}>Explorá el portfolio con comandos</span>
          </div>
          <a className="header-contact" href="#contacto" aria-current={active === 'contacto' ? 'location' : undefined} onClick={() => setExpanded(false)}>Contacto <ArrowUpRight size={15} /></a>
          <button id="menu-toggle" ref={menuToggle} type="button" className="icon-button menu-toggle" onClick={() => setExpanded(open => !open)} aria-expanded={expanded} aria-controls="site-nav" aria-label={expanded ? 'Cerrar menú' : 'Abrir menú'}>{expanded ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      {editorialEffects.navigationProgress ? <div ref={progressBar} className="nav-progress" aria-hidden="true" /> : null}
    </header>
  )
}
