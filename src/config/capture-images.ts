import manifest from './capture-variants.json' with { type: 'json' }

type CaptureVariants = { width: number; height: number; variants: number[] }
const variantsByPath: Record<string, CaptureVariants> = manifest
export const captureSizes = {
  stage: '(max-width: 368px) calc(100vw - 37px), (max-width: 1636px) 90vw, 1472px',
  card: '(max-width: 46rem) 85vw, (max-width: 96rem) 49vw, 800px',
  thumbnail: '(max-width: 45rem) 29vw, (max-width: 64rem) 21vw, 225px',
}

export function captureSources(path: string, thumbnail = false) {
  const data = variantsByPath[path]
  if (!data) throw new Error('Faltan las versiones de la captura ' + path)
  const { width, height, variants } = data
  const candidates = [...variants, width]
  const widths = thumbnail ? candidates.filter(candidate => candidate <= 480) : candidates.filter(candidate => candidate >= 320)
  const url = (candidate: number) => candidate === width ? path : path.replace(/\.webp$/, '-' + candidate + 'w.webp')
  return {
    src: url(widths[0] ?? width),
    srcSet: (widths.length ? widths : [width]).map(candidate => url(candidate) + ' ' + candidate + 'w').join(', '),
    width,
    height,
  }
}