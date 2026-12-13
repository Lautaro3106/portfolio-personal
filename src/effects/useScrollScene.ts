import { schedule, cancel } from './ticker'
﻿import { useEffect } from 'react'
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
    const render = () => update(element)
    const refresh = () => {
      if (media.matches) schedule(render)
    }
    const onPreferenceChange = () => {
      if (!media.matches) {
        cancel(render)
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
      cancel(render)
      resize.disconnect()
      media.removeEventListener('change', onPreferenceChange)
      window.removeEventListener('scroll', refresh)
      window.removeEventListener('resize', refresh)
    }
  }, [ref, enabled, update, query])
}
