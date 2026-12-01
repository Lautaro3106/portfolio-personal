import { useId } from 'react'
import type { Ref } from 'react'
import { brand } from '../config/brand'

export function HeroAperture({ aperture }: { aperture: Ref<SVGGElement> }) {
  const id = useId()
  const silhouette = '#' + id + '-lp'
  return (
    <div className="hero-art hero-art-lp" aria-hidden="true">
      <svg viewBox="0 0 760 700" focusable="false">
        <defs>
          <g id={id + '-lp'}>
            <svg x="230" y="57" width="470" height="575" viewBox="609 219 462 526">
              <use href={brand.svg + '#lp'} />
            </svg>
          </g>
          <mask id={id + '-lens'} x="0" y="0" width="760" height="700" maskUnits="userSpaceOnUse">
            <g ref={aperture} transform="translate(610 245)">
              <path fill="white" d="M-158-104H62l126 122L67 155h-221l-72-80Z" />
            </g>
          </mask>
        </defs>
        <g className="lp-outline"><use href={silhouette} /></g>
        <g className="lp-solid"><use href={silhouette} /></g>
        <g mask={`url(#${id}-lens)`}>
          <g className="lp-reveal"><use href={silhouette} /></g>
        </g>
      </svg>
    </div>
  )
}
