import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { editorialEffects } from '../config/effects'
import { projectHref, projects } from '../config/projects'
import { captureSizes, captureSources } from '../config/capture-images'
import { clampProgress, useScrollScene } from '../effects/useScrollScene'

const galleryQuery = '(min-width: 62rem) and (min-height: 43rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const formatIndex = (index: number) => String(index + 1).padStart(2, '0')
const lastIndex = projects.length - 1

function getSceneTargets(rail: HTMLElement) {
  return {
    progress: rail.querySelector<HTMLElement>('.project-progress'),
    track: rail.querySelector<HTMLElement>('.project-track'),
    slides: Array.from(rail.querySelectorAll('.project-slide'), (slide) => ({
      visual: slide.querySelector<HTMLElement>('.project-visual'),
      number: slide.querySelector<HTMLElement>('.project-number'),
      figure: slide.querySelector<HTMLElement>('figure'),
      info: slide.querySelector<HTMLElement>('.project-info'),
    })),
  }
}

function clearScene({ progress, track, slides }: ReturnType<typeof getSceneTargets>) {
  progress?.style.removeProperty('--scene')
  track?.style.removeProperty('--project-track-scene')
  for (const { visual, number, figure, info } of slides) {
    visual?.style.removeProperty('--project-fold-scene')
    visual?.style.removeProperty('--project-distance')
    number?.style.removeProperty('--project-number-scene')
    figure?.style.removeProperty('--project-offset')
    figure?.style.removeProperty('--project-distance')
    info?.style.removeProperty('--project-distance')
  }
}

export function Projects() {
  const ref = useRef<HTMLDivElement>(null)
  const targets = useRef<ReturnType<typeof getSceneTargets> | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const updateGallery = useCallback((element: HTMLElement) => {
    const stage = element.firstElementChild
    const scene = targets.current
    if (!stage || !scene) return

    const distance = element.offsetHeight - stage.clientHeight
    const header = document.querySelector('header')?.offsetHeight ?? 0
    const progress = distance > 0 ? clampProgress((header - element.getBoundingClientRect().top) / distance) : 0
    const value = String(progress)
    scene.progress?.style.setProperty('--scene', value)
    scene.track?.style.setProperty('--project-track-scene', value)
    if (editorialEffects.projectParallax) {
      scene.slides.forEach(({ visual, number, figure, info }, index) => {
        const offset = progress * lastIndex - index
        const distance = String(clampProgress(Math.abs(offset)))
        visual?.style.setProperty('--project-fold-scene', value)
        visual?.style.setProperty('--project-distance', distance)
        number?.style.setProperty('--project-number-scene', value)
        figure?.style.setProperty('--project-offset', String(offset))
        figure?.style.setProperty('--project-distance', distance)
        info?.style.setProperty('--project-distance', distance)
      })
    }
    element.dispatchEvent(new CustomEvent('project-index', { detail: Math.round(progress * lastIndex) }))
  }, [])
  useScrollScene(ref, editorialEffects.horizontalProjects, updateGallery, galleryQuery)

  useEffect(() => {
    const rail = ref.current
    if (!rail) return
    const scene = getSceneTargets(rail)
    targets.current = scene

    const media = matchMedia(galleryQuery)
    const syncIndex = (event: Event) => setActive((event as CustomEvent<number>).detail)
    const goToHash = () => {
      const index = projects.findIndex(({ id }) => location.hash === '#proyecto-' + id)
      if (index < 0) return
      if (editorialEffects.horizontalProjects && media.matches) alignProject(rail, index, updateGallery)
      else document.getElementById('proyecto-' + projects[index].id)?.scrollIntoView()
    }
    const syncMode = () => {
      if (media.matches) goToHash()
      else {
        clearScene(scene)
        setActive(null)
      }
    }
    const frame = requestAnimationFrame(goToHash)
    rail.addEventListener('project-index', syncIndex)
    media.addEventListener('change', syncMode)
    window.addEventListener('hashchange', goToHash)
    return () => {
      cancelAnimationFrame(frame)
      rail.removeEventListener('project-index', syncIndex)
      media.removeEventListener('change', syncMode)
      window.removeEventListener('hashchange', goToHash)
      clearScene(scene)
      targets.current = null
    }
  }, [updateGallery])

  return (
    <section id="proyectos" className="project-section" aria-labelledby="projects-title">
      <div className="wrap project-intro">
        <h2 id="projects-title" className="display-title">Proyectos</h2>
      </div>
      <div ref={ref} className="project-rail" data-horizontal={editorialEffects.horizontalProjects}
        data-parallax={editorialEffects.projectParallax} style={{ '--project-count': projects.length } as CSSProperties}>
        <div className="project-stage">
          <nav className="project-controls wrap" aria-label="Navegación de proyectos">
            <span className="project-progress" aria-hidden="true" />
            <ol>
              {projects.map(({ id, name }, index) => (
                <li key={id}>
                  <a href={'#proyecto-' + id} aria-label={formatIndex(index) + ' · ' + name} aria-current={index === active ? 'location' : undefined}
                    onClick={(event) => {
                      const rail = ref.current
                      if (!rail || !editorialEffects.horizontalProjects || !matchMedia(galleryQuery).matches ||
                        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                      event.preventDefault()
                      if (location.hash !== event.currentTarget.hash) history.pushState(null, '', event.currentTarget.hash)
                      alignProject(rail, index, updateGallery)
                      document.getElementById('proyecto-' + id)?.focus({ preventScroll: true })
                    }}>{formatIndex(index)}</a>
                </li>
              ))}
            </ol>
            <span className="project-total">/ {formatIndex(lastIndex)}</span>
          </nav>
          <div className="project-window">
            <div className="project-track">
              {projects.map((project, index) => (
                <article key={project.id} id={'proyecto-' + project.id} tabIndex={-1}
                  aria-labelledby={'title-' + project.id} className={'project-slide project-' + project.id}
                  onFocus={(event) => {
                    const rail = ref.current
                    if (!rail || !editorialEffects.horizontalProjects || !matchMedia(galleryQuery).matches) return
                    if (!event.currentTarget.contains(event.relatedTarget)) alignProject(rail, index, updateGallery)
                  }}>
                  <div className="project-composition wrap">
                    <div className="project-visual">
                      <figure>
                        <img {...captureSources(project.gallery[0].src)} sizes={captureSizes.card} alt={project.gallery[0].alt} loading="lazy" decoding="async" />
                        <figcaption>{project.gallery[0].caption}</figcaption>
                      </figure>
                      <span className="project-number" aria-hidden="true">{formatIndex(index)}</span>
                    </div>
                    <div className="project-info">
                      <p className="project-meta"><span className="project-status">{project.status}</span><span className="project-category">{project.category}</span></p>
                      <h3 id={'title-' + project.id}>{project.name}</h3>
                      <ul className="tags">{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
                      <p className="project-summary">{project.summary}</p>
                      <a className="button button-primary" href={projectHref(project)}>Explorar proyecto <ArrowUpRight size={17} aria-hidden="true" /></a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function alignProject(rail: HTMLElement, index: number, updateGallery: (rail: HTMLElement) => void) {
  const stage = rail.firstElementChild
  if (!stage) return
  const header = document.querySelector('header')?.offsetHeight ?? 0
  const distance = rail.offsetHeight - stage.clientHeight
  window.scrollTo({ top: scrollY + rail.getBoundingClientRect().top - header + distance * index / lastIndex, behavior: 'instant' })
  updateGallery(rail)
}




