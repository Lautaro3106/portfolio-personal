import { useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react'
import { stack } from '../config/portfolio'
import { projectHref, projects } from '../config/projects'
import { schedule, cancel, Spring } from '../effects/ticker'
import { clampProgress } from '../effects/useScrollScene'
import { BrandMark } from './BrandMark'
import './stack-map.css'

const icons: Record<string, string> = {
  React: 'react', TypeScript: 'typescript', 'Node.js': 'nodejs', NestJS: 'nestjs',
  MySQL: 'mysql', PostgreSQL: 'postgresql', 'Supabase Auth': 'supabase',
  'Supabase Storage': 'supabase', Python: 'python',
}
const names = { mauti: 'Mauti', cipolat: 'Cipolat', reportes: 'Automatización' }
const groups = ['front', 'back', 'data', 'automation', 'tests']

// Geometry is measured only on layout changes, never during the scroll trace.
function routeMap(map: HTMLElement) {
  const bounds = map.getBoundingClientRect()
  const hub = map.querySelector('.map-core')!.getBoundingClientRect()
  const x = hub.left - bounds.left + hub.width / 2
  const y = hub.top - bounds.top + hub.height / 2
  const mobile = map.querySelector<HTMLElement>('.map-toggle')!.offsetWidth > 0
  const wires = map.querySelectorAll<SVGPathElement>('.map-routes defs path')
  const ports = Array.from(map.querySelectorAll('.map-port'), port => port.getBoundingClientRect())
  ports.forEach((rect, i) => {
    const endX = rect.left - bounds.left + rect.width / 2
    const endY = rect.top - bounds.top + rect.height / 2
    const dir = Math.sign(endX - x)
    const elbow = endX - dir * Math.min(48, Math.abs(endX - x) * .19)
    const diagonal = Math.min(Math.abs(endY - y), Math.abs(elbow - x) * .58)
    const path = mobile
      ? `M${x} ${y} L${endX} ${y + x - endX} V${endY}`
      : i === 4 ? `M${x} ${y} V${endY}`
      : `M${x} ${y} L${elbow - dir * diagonal} ${endY - Math.sign(endY - y) * diagonal} L${elbow} ${endY} H${endX}`
    wires[i].setAttribute('d', path)
  })
}

function useMapMotion() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const map = ref.current!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const spring = new Spring(190, 26)
    let last = 0
    let nearby = false
    let measure = true
    let target = 0
    let readScroll = true
    let pointer: PointerEvent | undefined

    function draw(now: number) {
      if (!nearby) return
      if (measure) { routeMap(map); measure = false }
      if (!motion.matches) return
      if (readScroll || pointer) {
        const rect = map.getBoundingClientRect()
        if (pointer) {
          map.style.setProperty('--scan-x', pointer.clientX - rect.left + 'px')
          map.style.setProperty('--scan-y', pointer.clientY - rect.top + 'px')
          pointer = undefined
        }
        target = clampProgress((innerHeight - rect.top) / Math.min(innerHeight * .66, rect.height * .97))
        readScroll = false
      }
      const moving = spring.step(target, last ? now - last : 16)
      map.style.setProperty('--build', String(clampProgress(target * .48 + spring.value * .52)))
      last = moving ? now : 0
      if (moving) schedule(draw)
    }

    const scroll = () => { readScroll = true; if (nearby && motion.matches) schedule(draw) }
    const layout = () => { measure = readScroll = true; schedule(draw) }
    const move = (e: PointerEvent) => {
      if (motion.matches && e.pointerType === 'mouse') { pointer = e; schedule(draw) }
    }
    const visibility = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting
      if (nearby) {
        readScroll = true
        schedule(draw)
      }
    }, { rootMargin: '480px 0px' })
    visibility.observe(map)
    const observer = new ResizeObserver(layout)
    observer.observe(map)
    map.querySelectorAll('.map-group, .map-core').forEach(node => observer.observe(node))
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', layout)
    motion.addEventListener('change', layout)
    map.addEventListener('pointermove', move, { passive: true })
    layout()
    return () => {
      visibility.disconnect()
      observer.disconnect()
      cancel(draw)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', layout)
      motion.removeEventListener('change', layout)
      map.removeEventListener('pointermove', move)
    }
  }, [])
  return ref
}

export function StackMap() {
  const id = useId()
  const ref = useMapMotion()
  const [choice, setChoice] = useState(stack[0].items[0])
  const [preview, setPreview] = useState<string | null>(null)
  const active = preview ?? choice
  const matches = projects.filter(project => project.stack.includes(active))
  const current = stack.findIndex(group => group.items.includes(active))
  const choose = (tech: string) => { setPreview(null); setChoice(tech) }

  return (
    <div ref={ref} className="stack-map" onPointerLeave={() => setPreview(null)}
      onKeyDown={() => setPreview(null)}>
      <svg className="map-routes" aria-hidden="true">
        <defs>
          {groups.map(group => <path key={group} id={id + group} pathLength="1" />)}
        </defs>
        {groups.map(group => (
          <g key={group}>
            <use href={'#' + id + group} className="map-base" />
            <use href={'#' + id + group} className="map-line" />
          </g>
        ))}
        <g className="map-wire" data-lit="true">
          <use href={'#' + id + groups[current]} className="map-line" />
          <use href={'#' + id + groups[current]} className="map-pulse" key={active} />
        </g>
      </svg>
      <div className="map-core" aria-hidden="true">
        <svg viewBox="0 0 200 200" fill="none">
          <circle cx="100" cy="100" r="96" stroke="currentColor" strokeDasharray="1 5" strokeWidth="5" />
          <circle cx="100" cy="100" r="85" stroke="#79806a" />
          <circle className="map-ring" cx="100" cy="100" r="85" stroke="currentColor" strokeWidth="3" pathLength="1" />
          <circle cx="100" cy="100" r="70" stroke="#494e42" />
          <path d="M1 100h18m162 0h18M100 1v18m0 162v18" stroke="currentColor" strokeWidth="2" />
        </svg>
        <BrandMark className="map-logo" />
      </div>
      {stack.map(({ title, items }, i) => {
        const open = items.includes(choice)
        return (
          <div key={title} className={'map-group map-' + groups[i]} data-lit={current === i} data-open={open}>
            <h3>
              <span className="map-port" aria-hidden="true" />
              <span className="map-heading">{title}</span>
              <button type="button" className="map-toggle" aria-expanded={open} aria-controls={'tech-' + i}
                onClick={() => { if (!open) choose(items[0]) }} aria-disabled={open}>
                {title}<ChevronDown size={17} aria-hidden="true" />
              </button>
            </h3>
            <ul id={'tech-' + i} aria-label={title}>
              {items.map(item => (
                <li key={item}>
                  <label data-on={item === active} onPointerEnter={e => {
                    if (e.pointerType === 'mouse') setPreview(item)
                  }} onPointerLeave={() => setPreview(null)}>
                    <input type="radio" name="stack-technology" value={item} checked={choice === item}
                      onChange={() => choose(item)} onFocus={() => setPreview(null)} />
                    {icons[item] ? <img src={'/tecnologias/' + icons[item] + '.svg'} alt="" width="18" height="18" loading="lazy" />
                      : <span className="map-pin" aria-hidden="true" />}
                    <span>{item}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      <div className="map-reading">
        <div className="map-selection" aria-live="polite" aria-atomic="true">
          <strong>{active}</strong>
          <span>{active === 'Node.js' ? 'Entorno de desarrollo de este portfolio' : 'Proyectos que lo utilizan'}</span>
          <span className="sr-only">{matches.map(p => p.name).join(', ')}</span>
        </div>
        <div className="map-cases">
          {projects.map(project => (
            <a key={project.id} href={projectHref(project)} data-lit={matches.includes(project)}>
              {matches.includes(project) ? <Check size={16} aria-hidden="true" /> : <span aria-hidden="true">–</span>}
              {names[project.id]} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
