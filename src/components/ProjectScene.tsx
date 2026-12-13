import './project-scenes.css'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, FileSpreadsheet } from 'lucide-react'
import { captureSources } from '../config/capture-images'
import { projectHref } from '../config/projects'
import type { Project, ProjectCapture } from '../config/projects'

function Screen({ shot, className, sizes }: { shot: ProjectCapture; className: string; sizes: string }) {
  const ref = useRef<HTMLImageElement>(null)
  const [near, setNear] = useState(false)
  const { width, height, src, srcSet } = captureSources(shot.src)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setNear(true)
    }, { rootMargin: '480px 0px' })
    observer.observe(ref.current!.closest('.case-scene')!)
    return () => observer.disconnect()
  }, [])
  return <img ref={ref} className={className} width={width} height={height} sizes={sizes}
    style={{ aspectRatio: width + " / " + height }}
    srcSet={near ? srcSet : undefined} src={near ? src : undefined} alt={shot.alt} decoding="async" />
}

function Credits({ shots }: { shots: ProjectCapture[] }) {
  return <figcaption>{shots.map(shot => <span key={shot.src}>{shot.caption}</span>)}</figcaption>
}

function Showroom({ gallery }: Pick<Project, 'gallery'>) {
  const [home, panel] = gallery
  return (
    <figure className="scene-art showroom">
      <div className="showroom-stage">
        <div className="showroom-panel">
          <Screen shot={panel} className="panel-screen" sizes="(max-width: 760px) 53vw, 29vw" />
        </div>
        <div className="showroom-car">
          <Screen shot={home} className="car-screen" sizes="(max-width: 760px) 73vw, 41vw" />
        </div>
      </div>
      <Credits shots={[home, panel]} />
    </figure>
  )
}

const lap = 'M-20 399H26Q51 399 51 371V281Q51 257 67 232L186 49Q202 25 237 25H692Q782 25 782 115V351Q782 388 752 402L558 497Q538 507 513 507H393Q371 507 353 525L308 570'
function Workshop({ gallery }: Pick<Project, 'gallery'>) {
  const [home, , , orders] = gallery
  return (
    <figure className="scene-art workshop">
      <div className="workshop-stage">
        <svg className="workshop-track" viewBox="0 0 800 540" fill="none" aria-hidden="true">
          <g stroke="currentColor" strokeDasharray="6 7">
            <path d="M-75 140H910M382 0V540M678 0V540M0 458H890" />
            <circle cx="570" cy="256" r="221" />
            <circle cx="570" cy="256" r="206" strokeDasharray="2 13" strokeWidth="10" />
          </g>
          <path d={lap} stroke="#08090b" strokeWidth="23" />
          <path d={lap} stroke="#98403b" strokeWidth="2" />
          <path className="scene-trace" d={lap} stroke="#ff493e" strokeWidth="5" pathLength="1" />
          <path className="track-head" d={lap} stroke="#fff" strokeWidth="5" pathLength="1" />
        </svg>
        <Screen shot={home} className="workshop-home" sizes="(max-width: 760px) 70vw, 38vw" />
        <Screen shot={orders} className="workshop-orders" sizes="(max-width: 760px) 46vw, 23vw" />
      </div>
      <Credits shots={[home, orders]} />
    </figure>
  )
}

function ReportFlow({ gallery }: Pick<Project, 'gallery'>) {
  const [input, summary, , seller] = gallery
  return (
    <figure className="scene-art report-flow">
      <div className="flow-stage">
        <svg className="flow-pipes" viewBox="0 0 1000 240" preserveAspectRatio="none" fill="none" aria-hidden="true">
          {['M180 48H307L370 111H500L561 50H796','M184 120H780','M180 190H307L368 129H500L565 194H820'].map(d =>
            <g key={d}>
              <path d={d} stroke="#42828c" strokeWidth="1" />
              <path d={d} className="scene-trace" pathLength="1" stroke="currentColor" strokeWidth="2" />
              <path d={d} className="track-head" pathLength="1" stroke="white" strokeWidth="3" />
            </g>)}
        </svg>
        <svg className="flow-mobile" viewBox="0 0 360 230" fill="none" aria-hidden="true">
          <path d="M124 67H278V166H187" stroke="#42828c" strokeWidth="2" />
          <path className="scene-trace" d="M124 67H278V166H187" pathLength="1" stroke="currentColor" strokeWidth="2" />
          <path className="track-head" d="M124 67H278V166H187" pathLength="1" stroke="white" strokeWidth="3" />
        </svg>
        <Screen shot={input} className="flow-input" sizes="(max-width: 992px) 44vw, 24vw" />
        <div className="flow-engine"><img alt="" loading="lazy" src="/tecnologias/python.svg" /></div>
        <div className="flow-output">
          <Screen shot={seller} className="flow-seller" sizes="(max-width: 760px) 32vw, 21vw" />
          <Screen shot={summary} className="flow-summary" sizes="(max-width: 992px) 48vw, 27vw" />
        </div>
      </div>
      <div className="flow-labels">
        <span><FileSpreadsheet aria-hidden="true" /> Excel</span><ArrowRight aria-hidden="true" />
        <span>Python</span><ArrowRight aria-hidden="true" /><span>Reportes</span>
      </div>
      <Credits shots={[input, summary, seller]} />
    </figure>
  )
}

const artwork = { mauti: Showroom, cipolat: Workshop, reportes: ReportFlow }
export function ProjectScene({ project }: { project: Project }) {
  const Art = artwork[project.id]
  return (
    <div className="case-scene wrap">
      <div className="scene-heading">
        <p className="project-meta"><span className="project-status">{project.status}</span><span className="project-category">{project.category}</span></p>
        <h3 id={'title-' + project.id}>{project.id === 'cipolat'
          ? <>{project.name.slice(0, project.name.lastIndexOf(' '))} <span>{project.name.split(' ').at(-1)}</span></>
          : project.name}</h3>
      </div>
      <Art gallery={project.gallery} />
      <div className="scene-details">
        <p className="project-summary">{project.summary}</p>
        <ul className="tags">{project.technologies.map(item => <li key={item}>{item}</li>)}</ul>
        <a className="button button-primary" href={projectHref(project)}>Explorar proyecto <ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
    </div>
  )
}
