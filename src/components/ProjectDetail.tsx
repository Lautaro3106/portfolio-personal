import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react'
import { projectHref, projects } from '../config/projects'
import type { Project } from '../config/projects'
import { captureSizes, captureSources, captureStageSources } from '../config/capture-images'
import { BrandMark } from './BrandMark'
import { Spring, schedule, cancel } from '../effects/ticker'
import './project-detail.css'

function CaptureGallery({ project }: { project: Project }) {
  const [index, setIndex] = useState(0)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(() => new Set())
  const { gallery } = project
  const image = gallery[index]
  const viewer = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const nextCapture = useRef<HTMLButtonElement>(null)
  const stageFailed = failedImages.has('stage:' + image.src)
  const viewerFailed = failedImages.has('viewer:' + image.src)
  const expandDisabled = stageFailed || viewerFailed
  const markFailed = (rendition: 'stage' | 'viewer' | 'thumb', src: string) => {
    const key = rendition + ':' + src
    setFailedImages(current => current.has(key) ? current : new Set(current).add(key))
  }
  const move = (delta: number) => setIndex(current => (current + delta + gallery.length) % gallery.length)
  return (
    <section id="capturas" className="case-gallery wrap" data-plane="" aria-labelledby="case-gallery-title"
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}>
      <div className="case-gallery-bar">
        <h2 id="case-gallery-title">Capturas del proyecto</h2>
        <div className="case-gallery-arrows">
          <button type="button" onClick={() => move(-1)} aria-label="Captura anterior"><ArrowLeft size={19} /></button>
          <button type="button" ref={nextCapture} onClick={() => move(1)} aria-label="Captura siguiente"><ArrowRight size={19} /></button>
        </div>
      </div>
      <figure className="case-gallery-figure">
        <div className="case-stage">
          {stageFailed ? <p className="case-image-fallback" aria-hidden="true">Captura no disponible</p> : (
            <img key={image.src} {...captureStageSources(image.src)} alt={image.alt} loading="lazy" decoding="async" onError={() => {
              if (document.activeElement === opener.current) nextCapture.current?.focus()
              markFailed('stage', image.src)
            }} />
          )}
        </div>
        <figcaption><span aria-live="polite">{image.caption} · {index + 1} / {gallery.length}
          {expandDisabled ? <span className="sr-only">{stageFailed ? '. Captura no disponible.' : '. Ampliación no disponible.'}</span> : null}
        </span>
          <button className="case-expand" type="button" ref={opener} disabled={expandDisabled} aria-haspopup="dialog" onClick={() => { viewer.current?.showModal(); setViewerOpen(true) }}>
            <Maximize2 size={16} aria-hidden="true" /> Ampliar captura
          </button>
        </figcaption>
      </figure>
      <dialog className="case-viewer" ref={viewer} aria-labelledby="case-viewer-title" onClose={() => {
        setViewerOpen(false)
        if (expandDisabled) nextCapture.current?.focus()
        else opener.current?.focus()
      }}>
        <div className="case-viewer-bar">
          <p id="case-viewer-title" aria-live="polite">{image.caption}</p>
          <button type="button" autoFocus aria-label="Cerrar visor" onClick={() => viewer.current?.close()}><X size={21} aria-hidden="true" /></button>
        </div>
        {viewerOpen ? (
          viewerFailed ? <p className="case-image-fallback" role="status">Ampliación no disponible</p> : (
            <img key={image.src} src={image.src} alt={image.alt} decoding="async" onError={() => markFailed('viewer', image.src)} />
          )
        ) : null}
      </dialog>
      <ol className="case-thumbs">
        {gallery.map((capture, number) => (
          <li key={capture.src}>
            <button type="button" aria-label={capture.caption} aria-pressed={index === number} onClick={() => setIndex(number)}>
              {failedImages.has('thumb:' + capture.src) ? <span className="case-thumb-fallback" aria-hidden="true" /> : (
                <img {...captureSources(capture.src, true)} sizes={captureSizes.thumbnail} alt="" loading="lazy" decoding="async" onError={() => markFailed('thumb', capture.src)} />
              )}
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}


const layers = {
  mauti: [['Interfaz', 4], ['Acceso', 1], ['Datos', 1], ['Multimedia', 1]],
  cipolat: [['Interfaz', 4], ['API', 1], ['Persistencia', 2], ['Pruebas', 2]],
  reportes: [['Aplicación', 2], ['Lectura y análisis', 2], ['Escritura', 1]],
} as const

function Architecture({ project }: { project: Project }) {
  let start = 0
  return <section className="blueprint wrap">
    <div><h2>Arquitectura</h2><p>{project.architecture}</p></div>
    <div className="wiring">
      <h3>Tecnologías</h3>
      <dl>{layers[project.id].map(([label, count]) => {
        const group = project.stack.slice(start, start + count)
        start += count
        return <div key={label}><dt>{label}</dt><dd>{group.join(' · ')}</dd></div>
      })}</dl>
    </div>
  </section>
}

function useCaseMotion() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const page = root.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const sections = Array.from(page.querySelectorAll<HTMLElement>('[data-plane]'))
    const spring = new Spring(190, 26)
    let last = 0
    let tops: number[] = []
    function resize() {
      tops = []
      update()
    }
    function tick(time: number) {
      const moving = spring.step(window.scrollY, last ? time - last : 16)
      last = time
      const lag = (window.scrollY - spring.value) * .42
      const height = window.innerHeight
      const y = window.scrollY
      if (!tops.length) tops = sections.map(section => section.getBoundingClientRect().top + y)
      sections.forEach((section, i) => {
        const offset = tops[i] - y + lag
        const depth = Math.min(1, Math.max(0, -offset / height))
        const draw = Math.min(1, Math.max(0, (height - offset) / (height * .52)))
        section.style.setProperty('--depth', String(depth))
        section.style.setProperty('--draw', String(draw))
      })
      if (moving) schedule(tick)
    }
    function update() { if (!reduced.matches) schedule(tick) }
    function reset() {
      cancel(tick)
      spring.reset(window.scrollY)
      sections.forEach(section => {
        section.style.removeProperty('--draw')
        section.style.removeProperty('--depth')
      })
      update()
    }
    reset()
    window.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(resize)
    observer.observe(page)
    window.addEventListener('resize', resize)
    reduced.addEventListener('change', reset)
    return () => {
      cancel(tick)
      window.removeEventListener('scroll', update)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      reduced.removeEventListener('change', reset)
    }
  }, [])
  return root
}

function CaseHero({ project, number }: { project: Project; number: number }) {
  const [cover, detail] = [project.gallery[0], project.gallery[project.id === 'cipolat' ? 3 : 1]]
  const name = project.name.split(' ')
  const lead = project.id === 'cipolat' ? name.pop() : name.shift()
  return <div className="dossier" data-plane="">
    <div className="wrap spread">
      <div className="folio">
        <div className="case-meta"><span>0{number + 1} / 0{projects.length}</span><span className="project-status">{project.status}</span></div>
        <h1 aria-label={project.name}>
          {project.id === 'cipolat' && <span>{name.join(' ')} </span>}
          {lead}
          {project.id !== 'cipolat' && <span> {name.join(' ')}</span>}
        </h1>
        <p>{project.subtitle}</p>
        <div className="dossier-links">
          <a href="#capturas">Ver capturas <ArrowRight size={17} /></a>
          {project.url && <a href={project.url}>Visitar sitio publicado <ArrowUpRight size={17} /></a>}
        </div>
      </div>
      <figure className="exhibit">
        <svg viewBox="0 0 720 520" fill="none" aria-hidden="true">
          {Array.from({length: project.id === 'mauti' ? 28 : 9}, (_, i) =>
            <path key={i} transform={'translate(0 ' + (i * 9) + ')'} pathLength="1"
              d={project.id === 'mauti' ? 'M-250 365 Q135 370 350 130 T1000 10' :
                project.id === 'cipolat' ? 'M-60 370H320L610 10H920' : 'M-80 375H220L330 265H470L650 85H900'} />)}
        </svg>
        <img {...captureSources(cover.src)} sizes={captureSizes.card} alt={cover.alt} fetchPriority="high" />
        <img {...captureSources(detail.src)} sizes="(max-width: 46rem) 53vw, 28vw" alt={detail.alt} />
        <figcaption>{cover.caption} / {detail.caption}</figcaption>
      </figure>
    </div>
  </div>
}

export function ProjectDetail({ project }: { project: Project }) {
  const number = projects.indexOf(project)
  const previous = projects[number - 1]
  const next = projects[(number + 1) % projects.length]
  const root = useCaseMotion()
  return (
    <div className="case-page" data-case={project.id} ref={root}>
      <a className="skip-link" href="#caso">Saltar al contenido</a>
      <header className="case-header">
        <div className="wrap">
          <a href="/" aria-label="Lautaro Pautasso, inicio"><BrandMark className="brand-mark" /></a>
          <a className="case-back" href="/#proyectos"><ArrowLeft size={17} aria-hidden="true" /> Volver a Proyectos</a>
        </div>
      </header>
      <main id="caso" className="case-main" tabIndex={-1}>
        <CaseHero project={project} number={number} />
        <div className="brief" data-plane="">
          <div className="wrap">
            <p className="statement">{project.summary}</p>
            <div className="brief-body">
              <div>
                <section><h2>Problema</h2><p>{project.problem}</p></section>
                <section><h2>Solución</h2><p>{project.solution}</p></section>
              </div>
              <section><h2>Funcionalidades principales</h2>
                <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
              </section>
            </div>
          </div>
        </div>
        <div data-plane=""><Architecture project={project} /></div>
        <div className="notes wrap">
          <section><h2>Mi participación</h2><p>{project.contribution}</p></section>
          <section><h2>Desafíos técnicos</h2><p>{project.challenges}</p></section>
        </div>
        <section className="disclosure wrap"><h2>Estado y demostración</h2><p>{project.context}</p></section>
        <CaptureGallery project={project} />
        <nav className="case-pagination" aria-label="Otros casos de estudio">
          {previous && <a className="prior wrap" href={projectHref(previous)}><ArrowLeft size={16} /> Proyecto anterior · {previous.name}</a>}
          <a className="successor" data-case={next.id} data-plane="" href={projectHref(next)}>
            <div className="wrap">
              <div><span>Proyecto siguiente <ArrowRight /></span>{next.name}</div>
              <img {...captureSources(next.gallery[0].src)} sizes="35vw" alt="" loading="lazy" />
            </div>
          </a>
        </nav>
      </main>
    </div>
  )
}
