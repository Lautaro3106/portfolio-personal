import { useLayoutEffect, useRef } from 'react'
import { editorialEffects } from '../config/effects'
import { clampProgress as clamp } from './useScrollScene'
import { cancel, schedule, Spring } from './ticker'
import { contours, dissolve, traces } from './surfaces'

export function usePortfolioMotion() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || !editorialEffects.narrativeScroll) return
    const pins = Array.from(root.querySelectorAll<HTMLElement>('.pin'))
    const [hero, about] = pins
    const profile = root.querySelector<HTMLElement>('#perfil')!
    const projects = root.querySelector<HTMLElement>('#proyectos')!
    const [dark, ice] = root.querySelectorAll<HTMLCanvasElement>('.contours')
    const seam = root.querySelector<HTMLCanvasElement>('.dissolve')!
    const copy = root.querySelectorAll<HTMLElement>('.about-title, .about-text > *')
    const drawing = profile.querySelector<SVGSVGElement>('.about-drawing')!
    const bridge = document.querySelector<HTMLCanvasElement>('.stack-seam canvas')!
    const contact = document.querySelector<HTMLElement>('#contacto')!
    const footer = document.querySelector<HTMLElement>('.site-footer')!
    const contactLines = contact.querySelector<HTMLCanvasElement>('.closing-contours')!
    let closingPaint = -Infinity
    const mauti = projects.querySelector<HTMLElement>('.project-mauti')!
    const [cipolat, reports] = projects.querySelectorAll<HTMLElement>('.project-cipolat, .project-reportes')
    const track = projects.querySelector<HTMLElement>('.project-track')!
    const rail = projects.querySelector<HTMLElement>('.project-rail')!
    const beats = [mauti, cipolat, reports, bridge, contact, footer].map(node => ({
      node, spring: new Spring(190, 26), previous: -1,
    }))
    const title = projects.querySelector<HTMLElement>('.project-intro')!
    const media = matchMedia('(prefers-reduced-motion: no-preference)')
    const soft = matchMedia('(prefers-reduced-motion: reduce) and (max-width: 46rem), (prefers-reduced-motion: reduce) and (pointer: coarse)')
    const stack = document.getElementById('stack')!
    const surfaces = [profile, title, mauti, cipolat, reports, stack, contact, footer]
    let edges: { top: number; range: number }[] = []
    const entry = new Spring(190, 26)
    const exit = new Spring(190, 26)
    let last = 0
    let painted = -Infinity
    let measure = true

    const bar = document.querySelector('header')
    let header = 0
    let vertical = true
    let profileTop = 0
    let projectsTop = 0
    let positions: number[] = []
    let contactHeight = 0
    let footerHeight = 0
    function tick(time: number) {
      const view = window.innerHeight
      const y = window.scrollY
      if (soft.matches) {
        // Change only luminance during entry. No pinning, masks or spring inertia.
        if (measure) {
          edges = surfaces.map(node => ({
            top: node.getBoundingClientRect().top + y,
            range: Math.max(1, Math.min(node.offsetHeight, view * .55)),
          }))
          measure = false
        }
        edges.forEach(({ top, range }, i) => {
          const amount = clamp((view + y - top) / range)
          const style = surfaces[i].style
          const value = amount === 1 ? '' : `brightness(${(.84 + .16 * amount).toFixed(3)})`
          if (style.getPropertyValue('--entry-light') !== value) style.setProperty('--entry-light', value)
        })
        return
      }
      if (measure) {
        header = bar?.offsetHeight ?? 0
        vertical = track.offsetHeight > cipolat.offsetHeight + 1
        profileTop = profile.getBoundingClientRect().top + y
        projectsTop = projects.getBoundingClientRect().top + y
        positions = beats.map(({ node }) => node.getBoundingClientRect().top + y)
        contactHeight = contact.offsetHeight
        footerHeight = footer.offsetHeight
      }
      const span = Math.max(1, view - header)
      const a = clamp((view + y - profileTop) / span)
      const b = clamp((view + y - projectsTop) / span)
      const dt = last ? time - last : 16
      const goals = beats.map(({ node }, i) => {
        if (!vertical && (node === cipolat || node === reports)) {
          // Follow the gallery wipe, with a short delay before tracing the exposed artwork.
          return clamp((Number(node.style.getPropertyValue('--wipe')) - .32) / .68)
        }
        // The first slide follows its sticky stage in horizontal mode.
        const top = !vertical && node === mauti ? node.getBoundingClientRect().top : positions[i] - y
        const distance = node === footer ? footerHeight
          : node === contact ? Math.min(contactHeight, span) * .94
          : node === bridge ? span * .54 : span * .65
        return clamp((view - top) / Math.max(1, distance))
      })
      if (!measure && !last && a === entry.value && b === exit.value &&
        beats.every(({ spring }, i) => goals[i] === spring.value)) return
      if (measure) {
        const heights = pins.map(pin => pin.offsetHeight)
        pins.forEach((pin, i) => pin.style.setProperty('--dock', Math.min(header, view - heights[i]) + 'px'))
        entry.reset(a)
        exit.reset(b)
      }
      const opening = measure || entry.value !== a || exit.value !== b || a !== 1 || b !== 1
      let closing = measure
      const entering = entry.step(a, dt)
      const leaving = exit.step(b, dt)
      let moving = entering || leaving
      beats.forEach((beat, i) => {
        const { spring, node } = beat
        const goal = goals[i]
        if (measure) spring.reset(goal)
        const active = spring.step(goal, dt)
        moving ||= active
        const value = clamp(goal * .6 + spring.value * .4)
        if (!measure && beat.previous === value) return
        if (node === bridge) {
          if (!measure && active && time - painted < 24) return
          traces(bridge, value)
          painted = time
        } else {
          node.style.setProperty('--arrival', String(value))
          if (node === contact || node === footer) closing = true
        }
        beat.previous = value
      })
      if (closing && (measure || !moving || time - closingPaint >= 32)) {
        const enteringContact = Number(contact.style.getPropertyValue('--arrival'))
        const folding = Number(footer.style.getPropertyValue('--arrival'))
        const phase = enteringContact * 2.2 + folding * 1.5
        if (enteringContact > 0) contours(contactLines, phase, true)
        closingPaint = time
      }
      last = moving ? time : 0
      if (last) schedule(tick)
      if (!opening) return
      // Keep large anchor jumps in sync with native scrolling.
      const p = clamp(a * .55 + entry.value * .45)
      const q = clamp(b * .55 + exit.value * .45)
      hero.style.setProperty('--recede', String(p))
      if (editorialEffects.heroScroll) {
        hero.style.setProperty('--hero-travel', String(p))
        hero.dispatchEvent(new CustomEvent('hero-travel', { detail: p }))
      }
      about.style.setProperty('--recede', String(q))
      drawing.style.setProperty('--drift', String(1 - p - q))
      const cut = clamp(1 - p / .83)
      about.style.clipPath = cut ? `polygon(0 ${cut * 32}%, 43% ${cut * 32}%, 57% ${cut * 8}%, 83% ${cut * 8}%, 89% 0, 100% 0, 100% 100%, 0 100%)` : ''
      copy.forEach((node, i) => {
        const visible = clamp((p - .10 - i * .13) / .34)
        node.style.setProperty('--hidden-part', String(1 - visible))
      })
      title.style.setProperty('--hidden-part', String(1 - clamp((q - .08) / .42)))
      if (measure || !last || time - painted >= 24) {
        if (p < 1) contours(dark, p * 2, false)
        if (p > 0 && q < 1) contours(ice, (p + q) * 2, true)
        dissolve(seam, q)
        painted = time
      }
      measure = false
    }

    const refresh = () => { if (media.matches || soft.matches) schedule(tick) }
    const resize = () => { measure = true; refresh() }
    const observer = new ResizeObserver(resize)
    pins.forEach(pin => observer.observe(pin))
    if (bar) observer.observe(bar)
    observer.observe(root)
    observer.observe(rail)
    observer.observe(track)
    observer.observe(bridge)
    observer.observe(cipolat)
    observer.observe(stack)
    observer.observe(contact)
    observer.observe(footer)
    function focusProfile(event: FocusEvent) {
      if (!media.matches || !(event.target instanceof HTMLElement) || !event.target.matches(':focus-visible')) return
      const bounds = profile.getBoundingClientRect()
      if (bounds.top < 0 || bounds.top > innerHeight * .15) {
        profile.scrollIntoView({ behavior: 'instant' })
        event.target.scrollIntoView({ behavior: 'instant', block: 'nearest' })
      }
    }
    function mode() {
      cancel(tick)
      if (!soft.matches) surfaces.forEach(node => node.style.removeProperty('--entry-light'))
      root?.classList.toggle('motion', media.matches)
      about.style.clipPath = ''
      last = 0
      resize()
    }
    // A pinned link can have a viewport rect even when another layer covers it.
    function focus(event: FocusEvent) {
      if (media.matches && event.target instanceof HTMLElement && event.target.matches(':focus-visible')
        && profile.getBoundingClientRect().top < innerHeight - 1) {
        root?.scrollIntoView({ behavior: 'instant' })
      }
    }
    hero.addEventListener('focusin', focus)
    about.addEventListener('focusin', focusProfile)
    rail.addEventListener('project-index', refresh)
    media.addEventListener('change', mode)
    soft.addEventListener('change', mode)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', refresh, { passive: true })
    mode()
    return () => {
      cancel(tick)
      observer.disconnect()
      hero.removeEventListener('focusin', focus)
      about.removeEventListener('focusin', focusProfile)
      rail.removeEventListener('project-index', refresh)
      media.removeEventListener('change', mode)
      soft.removeEventListener('change', mode)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', refresh)
    }
  }, [])
  return ref
}
