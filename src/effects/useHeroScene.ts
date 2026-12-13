import { useEffect, useRef } from 'react'
import { editorialEffects } from '../config/effects'
import { cancel, schedule, Spring } from './ticker'
import type { createMonogram } from './monogram'

export function useHeroScene() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const art = canvas.parentElement!
    const hero = art.closest<HTMLElement>('.hero')!
    const pin = hero.parentElement!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const compact = matchMedia('(max-width: 46rem), (pointer: coarse)')
    const x = new Spring(155, 24)
    const y = new Spring(155, 24)
    const samples = Array.from({length: 12}, () => [0, 0, 0])
    let travel = Number(pin.style.getPropertyValue('--hero-travel')) || 0
    let scene: ReturnType<typeof createMonogram> | undefined
    let pending: AbortController | undefined
    let visible = false
    let disabled = false
    let resize = true
    let last = 0
    let goalX = 0
    let goalY = 0
    let pointer: PointerEvent | undefined
    let previous: number[] | undefined

    function active() {
      return visible && travel < .999 && !document.hidden && motion.matches && !disabled
    }
    function clearTrail() {
      for (const point of samples) point[2] = 0
      previous = undefined
      pointer = undefined
      last = 0
    }
    function release() {
      cancel(draw)
      pending?.abort()
      pending = undefined
      scene?.dispose()
      scene = undefined
      clearTrail()
      delete art.dataset.webgl
      hero.style.removeProperty('--field-x')
      hero.style.removeProperty('--field-y')
    }
    async function load() {
      const request = new AbortController()
      pending = request
      try {
        const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
        if (!context) { disabled = true; return }
        const module = await import('./monogram')
        if (request.signal.aborted || !active()) return
        scene = module.createMonogram(canvas, context, compact.matches)
        resize = true
        schedule(draw)
      } catch {
        if (!request.signal.aborted) { disabled = true; release() }
      } finally {
        if (pending === request) pending = undefined
      }
    }
    function wake() {
      if (!active()) { cancel(draw); clearTrail(); return }
      if (scene) schedule(draw)
      // The poster is the neutral frame. Only interaction needs a GPU context.
      else if (!pending && (pointer || travel > 0)) void load()
    }
    function draw(time: number) {
      if (!scene || !active()) return
      const dt = last ? Math.min(64, time - last) : 16
      last = time
      if (resize) { scene.resize(); resize = false }
      let wet = false
      for (const point of samples) {
        point[2] = Math.max(0, point[2] - dt / 820)
        if (point[2]) wet = true
      }
      if (pointer) {
        const box = canvas.getBoundingClientRect()
        const u = (pointer.clientX - box.left) / box.width
        const v = 1 - (pointer.clientY - box.top) / box.height
        goalX = Math.max(-1, Math.min(1, u * 2 - 1))
        goalY = Math.max(-1, Math.min(1, v * 2 - 1))
        const point = [u * .85, v, 1]
        if (!previous || samples[0][2] === 0 || Math.hypot(previous[0] - point[0], previous[1] - v) > .38) {
          clearTrail()
          samples[0] = point.slice()
        }
        samples.pop()
        samples.unshift(point)
        previous = point
        wet = true
        pointer = undefined
      }
      const mx = x.step(goalX, dt)
      const my = y.step(goalY, dt)
      const px = x.value
      const py = y.value
      art.style.setProperty('--echo-x', -px * 10 + 'px')
      art.style.setProperty('--echo-y', py * 8 + 'px')
      hero.style.setProperty('--field-x', -px * 5 + 'px')
      hero.style.setProperty('--field-y', py * 4 + 'px')
      if (!scene.draw(px, py, travel, samples)) {
        disabled = true
        release()
        return
      }
      art.dataset.webgl = 'ready'
      if (mx || my || wet) schedule(draw)
      else last = 0
    }
    function move(event: PointerEvent) {
      if (!editorialEffects.heroPointer || !active() || !event.isPrimary) return
      pointer = event
      wake()
    }
    function reset(event?: PointerEvent) {
      goalX = goalY = 0
      // A quick tap can end before the shared ticker draws the first sample.
      if (event?.pointerType !== 'touch' || event.type === 'pointercancel') pointer = undefined
      previous = undefined
      wake()
    }
    function scroll(event: Event) {
      travel = (event as CustomEvent<number>).detail
      wake()
    }
    function change() {
      release()
      disabled = false
      const bounds = hero.getBoundingClientRect()
      visible = bounds.bottom > 0 && bounds.top < innerHeight
      resize = true
      travel = motion.matches ? Number(pin.style.getPropertyValue('--hero-travel')) || 0 : 0
      reset()
    }
    function lost(event: Event) {
      event.preventDefault()
      disabled = true
      release()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake() })
    observer.observe(hero)
    const sizing = new ResizeObserver(() => { resize = true; wake() })
    sizing.observe(canvas)
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerdown', move, { passive: true })
    hero.addEventListener('pointercancel', reset)
    hero.addEventListener('pointerleave', reset)
    pin.addEventListener('hero-travel', scroll)
    motion.addEventListener('change', change)
    compact.addEventListener('change', change)
    document.addEventListener('visibilitychange', wake)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', change)
    return () => {
      observer.disconnect()
      sizing.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerdown', move)
      hero.removeEventListener('pointercancel', reset)
      hero.removeEventListener('pointerleave', reset)
      pin.removeEventListener('hero-travel', scroll)
      motion.removeEventListener('change', change)
      compact.removeEventListener('change', change)
      document.removeEventListener('visibilitychange', wake)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', change)
      release()
    }
  }, [])
  return ref
}
