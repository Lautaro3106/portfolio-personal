import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react'
import { projectHref, projects } from '../config/projects'
import type { Project } from '../config/projects'
import { captureSizes, captureSources, captureStageSources } from '../config/capture-images'
import { BrandMark } from './BrandMark'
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
    <section className="case-gallery" aria-labelledby="case-gallery-title"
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
            <img key={image.src} {...captureStageSources(image.src)} alt={image.alt} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" onError={() => {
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

export function ProjectDetail({ project }: { project: Project }) {
  const number = projects.indexOf(project)
  const previous = projects[number - 1]
  const next = projects[number + 1]
  return (
    <div className="case-page">
      <a className="skip-link" href="#caso">Saltar al contenido</a>
      <header className="case-header">
        <div className="wrap">
          <a href="/" aria-label="Lautaro Pautasso, inicio"><BrandMark className="brand-mark" /></a>
          <a className="case-back" href="/#proyectos"><ArrowLeft size={17} aria-hidden="true" /> Volver a Proyectos</a>
        </div>
      </header>
      <main id="caso" className="wrap case-main" tabIndex={-1}>
        <div className="case-intro">
          <div className="case-meta"><span>{String(number + 1).padStart(2, '0')} / 0{projects.length}</span><span className="project-status">{project.status}</span></div>
          <h1>{project.name}</h1>
          <p className="case-subtitle">{project.subtitle}</p>
          <p className="case-summary">{project.summary}</p>
          {project.url && <a className="project-link" href={project.url}>Visitar sitio publicado <ArrowUpRight size={17} aria-hidden="true" /></a>}
        </div>
        <CaptureGallery project={project} />
        <div className="case-copy">
          <section><h2>Problema</h2><p>{project.problem}</p></section>
          <section><h2>Solución</h2><p>{project.solution}</p></section>
          <section><h2>Funcionalidades principales</h2><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></section>
          <section><h2>Mi participación</h2><p>{project.contribution}</p></section>
          <section><h2>Arquitectura</h2><p>{project.architecture}</p></section>
          <section><h2>Desafíos técnicos</h2><p>{project.challenges}</p></section>
          <section><h2>Tecnologías</h2><ul className="case-stack">{project.stack.map(technology => <li key={technology}>{technology}</li>)}</ul></section>
          <section><h2>Estado y demostración</h2><p>{project.context}</p></section>
        </div>
        <nav className="case-pagination" aria-label="Otros casos de estudio">
          {previous && <a href={projectHref(previous)}><span><ArrowLeft size={16} aria-hidden="true" /> Proyecto anterior</span>{previous.name}</a>}
          {next && <a href={projectHref(next)}><span>Proyecto siguiente <ArrowRight size={16} aria-hidden="true" /></span>{next.name}</a>}
        </nav>
      </main>
    </div>
  )
}

