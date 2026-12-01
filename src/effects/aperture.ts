import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { editorialEffects } from '../config/effects'

export function useHeroAperture(hero: RefObject<HTMLElement | null>) {
  const layer = useRef<SVGGElement>(null)

  useEffect(() => {
    const host = hero.current
    const mask = layer.current
    if (!host || !mask || !editorialEffects.heroPointer) return

    const fine = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
    const svg = mask.ownerSVGElement
    if (!svg) return
    let frame = 0
    let x = 610
    let y = 245
    let targetX = x
    let targetY = y

    function render() {
      frame = 0
      x += (targetX - x) * .18
      y += (targetY - y) * .18
      mask?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`)
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > .4) frame = requestAnimationFrame(render)
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render)
    }

    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType === 'touch') return
      const matrix = svg?.getScreenCTM()
      if (!matrix) return
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
      targetX = Math.max(-80, Math.min(840, point.x))
      targetY = Math.max(-80, Math.min(780, point.y))
      schedule()
    }

    function reset() {
      targetX = 610
      targetY = 245
      if (fine.matches) schedule()
      else {
        cancelAnimationFrame(frame)
        frame = 0
        x = targetX
        y = targetY
        mask?.setAttribute('transform', 'translate(610 245)')
      }
    }

    host.addEventListener('pointermove', move, { passive: true })
    host.addEventListener('pointerleave', reset)
    fine.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', reset)
      fine.removeEventListener('change', reset)
    }
  }, [hero])

  return layer
}

export function moveMagnet(event: React.PointerEvent<HTMLAnchorElement>) {
  if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
  const link = event.currentTarget
  const bounds = link.getBoundingClientRect()
  link.style.setProperty('--magnet-x', `${(event.clientX - bounds.left - bounds.width / 2) * .15}px`)
  link.style.setProperty('--magnet-y', `${(event.clientY - bounds.top - bounds.height / 2) * .28}px`)
}

export function resetMagnet(event: React.PointerEvent<HTMLAnchorElement>) {
  event.currentTarget.style.removeProperty('--magnet-x')
  event.currentTarget.style.removeProperty('--magnet-y')
}

