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

export function useCtaMagnet() {
  const ref = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const link = ref.current
    const arrow = link?.querySelector('svg')
    if (!link || !arrow || !editorialEffects.magneticActions) return

    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let bounds: DOMRect | undefined
    let frame = 0
    let x = 0
    let y = 0
    const invalidateBounds = () => { bounds = undefined }
    const reset = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      invalidateBounds()
      arrow.style.removeProperty('--magnet-offset')
    }
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse' || link.matches(':focus-visible')) return
      x = event.clientX
      y = event.clientY
      if (frame) return

      frame = requestAnimationFrame(() => {
        frame = 0
        bounds ??= link.getBoundingClientRect()
        const offsetX = Math.max(-3, Math.min(3, (x - bounds.left - bounds.width / 2) * .15))
        const offsetY = Math.max(-3, Math.min(3, (y - bounds.top - bounds.height / 2) * .28))
        arrow.style.setProperty('--magnet-offset', `translate(${offsetX}px, ${offsetY}px)`)
      })
    }
    const resize = new ResizeObserver(invalidateBounds)
    resize.observe(link)
    link.addEventListener('pointermove', move, { passive: true })
    link.addEventListener('pointerleave', reset)
    link.addEventListener('pointercancel', reset)
    link.addEventListener('pointerdown', reset)
    link.addEventListener('focus', reset)
    media.addEventListener('change', reset)
    window.addEventListener('scroll', invalidateBounds, { capture: true, passive: true })
    window.addEventListener('resize', invalidateBounds)
    document.fonts.addEventListener('loadingdone', invalidateBounds)

    return () => {
      reset()
      resize.disconnect()
      link.removeEventListener('pointermove', move)
      link.removeEventListener('pointerleave', reset)
      link.removeEventListener('pointercancel', reset)
      link.removeEventListener('pointerdown', reset)
      link.removeEventListener('focus', reset)
      media.removeEventListener('change', reset)
      window.removeEventListener('scroll', invalidateBounds, true)
      window.removeEventListener('resize', invalidateBounds)
      document.fonts.removeEventListener('loadingdone', invalidateBounds)
    }
  }, [])

  return ref
}

