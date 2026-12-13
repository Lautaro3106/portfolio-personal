import { useId } from 'react'
import { useHeroScene } from '../effects/useHeroScene'
import { brand } from '../config/brand'

export function HeroAperture() {
  const canvas = useHeroScene()
  const id = useId()
  const silhouette = '#' + id + '-lp'
  return (
    <div className="hero-art hero-art-lp" aria-hidden="true">
      <svg viewBox="0 0 760 700" focusable="false">
        <defs>
          <linearGradient id={id + '-metal'} x2=".42" y2="1">
            <stop stopColor="#eff3e7" />
            <stop offset=".18" stopColor="#555952" />
            <stop offset=".38" stopColor="#101110" />
            <stop offset=".56" stopColor="#373a36" />
            <stop offset=".83" stopColor="#090a09" />
            <stop offset="1" stopColor="#929789" />
          </linearGradient>
          <g id={id + '-lp'}>
            <svg x="230" y="57" width="470" height="575" viewBox="609 219 462 526">
              <use href={brand.svg + '#lp'} />
            </svg>
          </g>
          <mask id={id + '-lens'} x="0" y="0" width="760" height="700" maskUnits="userSpaceOnUse">
            <g transform="translate(610 245)">
              <path fill="white" d="M-158-104H62l126 122L67 155h-221l-72-80Z" />
            </g>
          </mask>
        </defs>
        <g className="lp-outline">
          {[0, 1, 2, 3, 4, 5].map(i => (
            <use key={i} href={silhouette} x={-14 * i} y={10 * i} opacity={.8 - i * .13} />
          ))}
        </g>
        <g className="lp-solid">
          {Array.from({ length: 20 }, (_, i) => (
            <use key={i} href={silhouette} x={i - 20} y={(20 - i) * .72}
              fill={i < 4 ? '#D4FF00' : '#161811'} />
          ))}
          <use href={silhouette} fill={`url(#${id}-metal)`} stroke="#d6dccc" strokeWidth="1.6" />
        </g>
        <g className="lp-fallback" mask={`url(#${id}-lens)`}>
          <g className="lp-reveal"><use href={silhouette} /></g>
        </g>
      </svg>
      <img className="hero-rest" src="/brand/lp-rest.webp" width="850" height="1000" alt=""
        onLoad={event => { event.currentTarget.dataset.loaded = 'true' }} />
      <canvas ref={canvas} className="hero-webgl" />
    </div>
  )
}
