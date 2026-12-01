import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, TerminalSquare, X } from 'lucide-react'
import { editorialEffects } from '../config/effects'
import { profile } from '../config/portfolio'
import { BrandMark } from './BrandMark'

const sectionLinks = [
  ['inicio', 'Inicio'],
  ['perfil', 'Sobre mí'],
  ['proyectos', 'Proyectos'],
  ['stack', 'Stack'],
] as const
const sectionIds = [...sectionLinks.map(([id]) => id), 'contacto']

export function Navigation({ openTerminal }: { openTerminal: () => void }) {
  const [active, setActive] = useState('inicio')
  const [expanded, setExpanded] = useState(false)
  const [tooltipDismissed, setTooltipDismissed] = useState(false)

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).reverse()
    let frame = 0
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      const progress = max > 0 ? scrollY / max : 0
      const current = sections.find((section) => section && section.getBoundingClientRect().top < innerHeight * 0.36)
      setActive(progress >= 0.99 ? 'contacto' : current?.id ?? 'inicio')
      if (editorialEffects.navigationProgress) document.documentElement.style.setProperty('--scroll-progress', String(progress))
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <header className="site-header">
      <div className="header-inner wrap">
        <a className="brand-link" href="#inicio" aria-label={profile.name + ', inicio'} onClick={() => setExpanded(false)}>
          <BrandMark className="brand-mark" />

        </a>
        <nav id="site-nav" aria-label="Navegación principal" className={expanded ? 'nav-open' : undefined} onKeyDown={(event) => {
          if (expanded && event.key === 'Escape') {
            setExpanded(false)
            document.getElementById('menu-toggle')?.focus()
          }
        }}>
          {sectionLinks.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={() => setExpanded(false)}>{label}</a>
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
          <button id="menu-toggle" type="button" className="icon-button menu-toggle" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls="site-nav" aria-label={expanded ? 'Cerrar menú' : 'Abrir menú'}>{expanded ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      {editorialEffects.navigationProgress ? <div className="nav-progress" aria-hidden="true" /> : null}
    </header>
  )
}
