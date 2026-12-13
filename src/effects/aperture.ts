import { schedule as enqueue, cancel } from './ticker'
import { useEffect, useRef } from 'react'
import { editorialEffects } from '../config/effects'

export function useCtaMagnet() {
  const ref = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const link = ref.current
    const arrow = link?.querySelector('svg')
    if (!link || !arrow || !editorialEffects.magneticActions) return

    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let bounds: DOMRect | undefined
    let x = 0
    let y = 0
    const invalidateBounds = () => { bounds = undefined }
    const reset = () => {
      cancel(render)
      invalidateBounds()
      arrow.style.removeProperty('--magnet-offset')
    }
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse' || link.matches(':focus-visible')) return
      x = event.clientX
      y = event.clientY
      enqueue(render)
    }
    const render = () => {
      bounds ??= link.getBoundingClientRect()
      const offsetX = Math.max(-3, Math.min(3, (x - bounds.left - bounds.width / 2) * .15))
      const offsetY = Math.max(-3, Math.min(3, (y - bounds.top - bounds.height / 2) * .28))
      arrow.style.setProperty('--magnet-offset', `translate(${offsetX}px, ${offsetY}px)`)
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

