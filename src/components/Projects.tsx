import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { editorialEffects } from '../config/effects'
import { projects } from '../config/projects'
import { ProjectScene } from './ProjectScene'
import { clampProgress, useScrollScene } from '../effects/useScrollScene'

const galleryQuery = '(min-width: 62rem) and (min-height: 43rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const formatIndex = (index: number) => String(index + 1).padStart(2, '0')
const lastIndex = projects.length - 1

function getSceneTargets(rail: HTMLElement) {
  return {
    progress: rail.querySelector<HTMLElement>('.project-progress'),
    track: rail.querySelector<HTMLElement>('.project-track'),
    slides: rail.querySelectorAll<HTMLElement>('.project-slide'),
  }
}

function clearScene({ progress, track, slides }: ReturnType<typeof getSceneTargets>) {
  progress?.style.removeProperty('--scene')
  track?.style.removeProperty('--project-track-scene')
  for (const layer of slides) {
    layer.style.removeProperty('--wipe')
    layer.style.removeProperty('--shift')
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
    if (scene.progress?.style.getPropertyValue('--scene') === value) return
    scene.progress?.style.setProperty('--scene', value)
    scene.track?.style.setProperty('--project-track-scene', value)
    if (editorialEffects.projectParallax) {
      scene.slides.forEach((layer, index) => {
        const offset = progress * lastIndex - index
        layer.style.setProperty('--wipe', String(clampProgress(1 + offset)))
        layer.style.setProperty('--shift', String(offset))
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
      <canvas className="dissolve" aria-hidden="true" />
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
                  <ProjectScene project={project} />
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




