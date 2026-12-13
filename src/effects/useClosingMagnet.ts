import { useEffect, useRef } from 'react'
import { editorialEffects } from '../config/effects'
import { cancel, schedule, Spring } from './ticker'

export function useClosingMagnet() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const scope = ref.current
    if (!scope || !editorialEffects.magneticActions) return
    const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const controls = scope.querySelectorAll<HTMLElement>('a, button')
    const cleanups = Array.from(controls, control => {
      const x = new Spring(240, 26)
      const y = new Spring(240, 26)
      let pointer: PointerEvent | undefined
      let last = 0

      function draw(time: number) {
        const dt = last ? time - last : 16
        let dx = 0
        let dy = 0
        if (pointer) {
          const rect = control.getBoundingClientRect()
          dx = (pointer.clientX - rect.left) / rect.width * 2 - 1
          dy = (pointer.clientY - rect.top) / rect.height * 2 - 1
        }
        const movingX = x.step(dx, dt)
        const movingY = y.step(dy, dt)
        control.style.setProperty('--pull-x', String(x.value))
        control.style.setProperty('--pull-y', String(y.value))
        last = movingX || movingY ? time : 0
        if (last) schedule(draw)
      }
      function move(event: PointerEvent) {
        if (!enabled.matches || event.pointerType !== 'mouse' || control.matches(':focus-visible')) return
        pointer = event
        schedule(draw)
      }
      function leave() {
        if (!pointer) return
        pointer = undefined
        schedule(draw)
      }
      function clear() {
        cancel(draw)
        pointer = undefined
        last = 0
        x.reset(0)
        y.reset(0)
        control.style.removeProperty('--pull-x')
        control.style.removeProperty('--pull-y')
      }
      control.addEventListener('pointermove', move, { passive: true })
      control.addEventListener('pointerleave', leave)
      control.addEventListener('pointercancel', leave)
      control.addEventListener('focus', clear)
      enabled.addEventListener('change', clear)
      return () => {
        clear()
        control.removeEventListener('pointermove', move)
        control.removeEventListener('pointerleave', leave)
        control.removeEventListener('pointercancel', leave)
        control.removeEventListener('focus', clear)
        enabled.removeEventListener('change', clear)
      }
    })
    return () => cleanups.forEach(cleanup => cleanup())
  }, [])
  return ref
}
