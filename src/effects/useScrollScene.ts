import { useEffect } from 'react'
import type { RefObject } from 'react'

export const clampProgress = (value: number) => Math.max(0, Math.min(1, value))

export function useScrollScene(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  update: (element: HTMLElement) => void,
  query = '(prefers-reduced-motion: no-preference)',
) {
  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return

    const media = matchMedia(query)
    let frame = 0
    const refresh = () => {
      if (!media.matches || frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        update(element)
      })
    }
    const onPreferenceChange = () => {
      if (!media.matches) {
        cancelAnimationFrame(frame)
        frame = 0
        element.style.removeProperty('--scene')
      }
      refresh()
    }
    const resize = new ResizeObserver(refresh)
    resize.observe(element)
    media.addEventListener('change', onPreferenceChange)
    window.addEventListener('scroll', refresh, { passive: true })
    window.addEventListener('resize', refresh)
    refresh()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      media.removeEventListener('change', onPreferenceChange)
      window.removeEventListener('scroll', refresh)
      window.removeEventListener('resize', refresh)
    }
  }, [ref, enabled, update, query])
}

export function updateScene(element: HTMLElement) {
  const { top, height } = element.getBoundingClientRect()
  element.style.setProperty('--scene', String(clampProgress((innerHeight - top) / (height + innerHeight))))
}
