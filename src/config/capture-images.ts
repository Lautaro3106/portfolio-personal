import manifest from './capture-variants.json' with { type: 'json' }

type CaptureVariants = {
  width: number
  height: number
  variants: number[]
  fitStageSizes?: boolean
  stageVariants?: number[]
}
const variantsByPath: Record<string, CaptureVariants> = manifest
export const captureSizes = {
  stage: '(max-width: 368px) calc(100vw - 37px), (max-width: 1636px) 90vw, 1472px',
  card: '(max-width: 46rem) 85vw, (max-width: 96rem) 49vw, 800px',
  thumbnail: '(max-width: 45rem) 29vw, (max-width: 64rem) 21vw, 225px',
}

function buildCaptureSources(path: string, mode: 'card' | 'thumbnail' | 'stage') {
  const data = variantsByPath[path]
  if (!data) throw new Error('Faltan las versiones de la captura ' + path)
  const { width, height, variants, stageVariants = [] } = data
  const candidates = mode === 'stage' ? [...variants, ...stageVariants, width] : [...variants, width]
  const widths = mode === 'thumbnail' ? candidates.filter(candidate => candidate <= 480) : candidates.filter(candidate => candidate >= 320)
  const url = (candidate: number) => candidate === width ? path : path.replace(/\.webp$/, '-' + candidate + 'w.webp')
  return {
    src: url(widths[0] ?? width),
    srcSet: (widths.length ? widths : [width]).map(candidate => url(candidate) + ' ' + candidate + 'w').join(', '),
    width,
    height,
  }
}

export function captureSources(path: string, thumbnail = false) {
  return buildCaptureSources(path, thumbnail ? 'thumbnail' : 'card')
}

export function captureStageSources(path: string) {
  const sources = buildCaptureSources(path, 'stage')
  if (!variantsByPath[path].fitStageSizes) return { ...sources, sizes: captureSizes.stage }

  // The cover fills the height of the 16:10 stage, inside its one-pixel border.
  // Match the wrap's gutter and max width in styles.css.
  const ratio = sources.width / sources.height
  const fit = ratio * 10 / 16
  const border = 2 * ratio
  const sizes = [
    `(max-width: 368px) calc(${100 * fit}vw - ${2.3 * fit}rem - ${border}px)`,
    `(max-width: 1636px) calc(${90 * fit}vw - ${border}px)`,
    `${1472 * fit - border}px`,
  ].join(', ')
  return { ...sources, sizes }
}
