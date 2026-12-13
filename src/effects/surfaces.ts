function surface(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  if (!ctx || !width || !height) return
  const ratio = Math.min(devicePixelRatio, width < 700 ? 1.5 : 2)
  if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio)
  if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, width, height)
  return { ctx, width, height }
}

// A shared family of curves, sampled less densely on narrow screens.
export function contours(canvas: HTMLCanvasElement, phase: number, light: boolean) {
  const layer = surface(canvas)
  if (!layer) return
  const { ctx, width, height } = layer
  const count = width < 700 ? 17 : 32
  ctx.strokeStyle = light ? 'rgba(15,31,43,.11)' : 'rgba(211,255,90,.16)'
  ctx.lineWidth = .85
  ctx.beginPath()
  for (let i = -count; i < count * 2; i++) {
    const u = i / count
    for (let y = 0; y <= height + 12; y += 12) {
      const v = y / height
      const wave = Math.sin(5 * v + 3 * u + phase)
      const x = width * (u - v * .36 + wave * .18 + .07 * Math.cos(7 * u - phase))
      if (y === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
  }
  ctx.stroke()
}

// Stable cell order keeps the seam reversible, even on slow trackpad input.
export function dissolve(canvas: HTMLCanvasElement, progress: number) {
  const layer = surface(canvas)
  if (!layer || progress <= 0 || progress >= 1) return
  const { ctx, width, height } = layer
  const cell = width < 700 ? 14 : 24
  const envelope = Math.sin(Math.PI * progress)
  for (let x = 0; x < width; x += cell) {
    const col = x / cell
    const extent = height * envelope * (.75 + .22 * Math.sin(col * .12 + progress * 5))
    for (let row = 0; row * cell < extent; row++) {
      const hash = Math.imul(col + 53, 134775813) ^ Math.imul(row + 9, 668265263)
      const noise = (Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 0) / 4294967296
      const depth = row * cell / extent
      if (row && depth + noise * .54 + ((col + row) % 2) * .22 > 1) continue
      ctx.fillStyle = row && noise < .045 ? '#d4ff00' : '#050505'
      ctx.fillRect(x, height - (row + 1) * cell, cell + .25, cell + .25)
    }
  }
}

// The same coordinates become short signal traces as the blue plane recedes.
export function traces(canvas: HTMLCanvasElement, progress: number) {
  const layer = surface(canvas)
  if (!layer) return
  const { ctx, width, height } = layer
  const pitch = width < 700 ? 15 : 21
  const front = progress * 1.7 - .34
  ctx.lineWidth = 1.25
  for (let x = pitch / 2; x < width; x += pitch) {
    const wave = Math.sin(x / width * 7 + progress * 3)
    for (let y = pitch / 2; y < height; y += pitch) {
      const delta = y / height + wave * .17 - front
      const size = Math.max(0, 1 - Math.abs(delta) * 1.65)
      if (!size) continue
      const tone = delta > .07 ? '#39edab' : '#d4ff00'
      ctx.fillStyle = tone
      ctx.strokeStyle = tone
      ctx.beginPath()
      ctx.arc(x, y, .35 + size * 1.65, 0, Math.PI * 2)
      ctx.fill()
      if ((Math.round(x / pitch) + Math.floor(y / pitch)) % 3 === 0) {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + pitch * .48 * size, y - pitch * size)
        ctx.lineTo(x + pitch * .48 * size, y - pitch * size * 1.8)
        ctx.stroke()
      }
    }
  }
}
