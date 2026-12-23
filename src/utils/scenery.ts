import { readContours, readOutline, swellAt } from './contour'

export interface Shape {
  /** Anchor and control points of the crest, as alternating x and y values. */
  crest: number[]
  outline: Path2D
  width: number
  height: number
  /** Height of the highest point of the crest. */
  peak: number
  from: [number, number]
  to: [number, number]
  opacity: number
  stops: { offset: number; color: string; opacity: number }[]
}

// Read an exported SVG once and keep what a canvas needs to draw it.
export function readShapes(source: string): Shape[] {
  const { viewBox, contours } = readContours(source)
  const [, , width, height] = viewBox.split(' ').map(Number) as [number, number, number, number]
  return contours.map(({ path, opacity, gradient, stops }) => {
    const { values, floats } = readOutline(path)
    const crest = values.flatMap((y, i) => (floats[i]! < 0 ? [] : [values[floats[i]!]!, y]))
    return {
      crest,
      outline: new Path2D(path),
      width,
      height,
      peak: Math.min(...crest.filter((_, i) => i % 2)),
      from: [Number(gradient.x1 ?? 0), Number(gradient.y1 ?? 0)],
      to: [Number(gradient.x2 ?? 0), Number(gradient.y2 ?? height)],
      opacity: Number(opacity),
      stops: stops.map((stop) => ({
        offset: Number(stop.offset),
        color: stop.color,
        opacity: Number(stop.opacity),
      })),
    }
  })
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** Blend two hexadecimal colors and apply an opacity. */
export function tint(color: string, other = color, amount = 0, opacity = 1) {
  const target = channels(other)
  const mixed = channels(color).map((value, i) => Math.round(value + (target[i]! - value) * amount))
  return `rgb(${mixed.join(' ')} / ${opacity})`
}

/** The exported gradient of a shape, blended with a shade. */
export function shadeShape(
  context: CanvasRenderingContext2D,
  { from, to, stops, opacity }: Shape,
  shade?: string,
  amount = 0,
) {
  const gradient = context.createLinearGradient(...from, ...to)
  for (const stop of stops)
    gradient.addColorStop(
      stop.offset,
      tint(stop.color, shade ?? stop.color, amount, stop.opacity * opacity),
    )
  return gradient
}

/** Light that grazes the crest from the right and fades down the slope. */
export function lightShape(context: CanvasRenderingContext2D, shape: Shape, color: string) {
  const fall = shape.peak + (shape.height - shape.peak) * 0.62
  const gradient = context.createLinearGradient(
    shape.width * 0.8,
    shape.peak,
    shape.width * 0.55,
    fall,
  )
  gradient.addColorStop(0, tint(color))
  gradient.addColorStop(0.35, tint(color, color, 0, 0.42))
  gradient.addColorStop(1, tint(color, color, 0, 0))
  return gradient
}

/** Trace the living surface of a wave down to a depth, in units of the artwork. */
export function traceSwell(
  context: CanvasRenderingContext2D,
  { crest, width }: Shape,
  phase: number,
  height: number,
  depth: number,
) {
  const y = (i: number) => crest[i + 1]! + swellAt(crest[i]!, phase, height)
  context.beginPath()
  context.moveTo(crest[0]!, y(0))
  for (let i = 2; i < crest.length; i += 6)
    context.bezierCurveTo(crest[i]!, y(i), crest[i + 2]!, y(i + 2), crest[i + 4]!, y(i + 4))
  context.lineTo(width, depth)
  context.lineTo(0, depth)
  context.closePath()
}

/** Paint a texture once so that scenes can stretch it instead of rebuilding its gradients. */
export function createTexture(
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
) {
  const texture = document.createElement('canvas')
  texture.width = width
  texture.height = height
  const context = texture.getContext('2d')
  if (context) paint(context)
  return texture
}

/** A soft round glow that fades from the center. */
export function createGlow(color: string, core = color) {
  return createTexture(64, 64, (context) => {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, core)
    gradient.addColorStop(0.18, tint(color, color, 0, 0.8))
    gradient.addColorStop(1, tint(color, color, 0, 0))
    context.fillStyle = gradient
    context.fillRect(0, 0, 64, 64)
  })
}

/** A bank of fog made of three soft patches. */
export function createMist(color: string) {
  const glow = createGlow(color)
  return createTexture(320, 96, (context) => {
    context.drawImage(glow, -10, 10, 160, 80)
    context.drawImage(glow, 70, 22, 200, 68)
    context.drawImage(glow, 190, 4, 140, 84)
  })
}

/** Shafts of light that fade towards the surface and the depths. */
export function createRays(color: string) {
  return createTexture(512, 256, (context) => {
    for (const [x, size] of [
      [70, 46],
      [170, 26],
      [250, 60],
      [370, 34],
      [450, 50],
    ] as const) {
      const beam = context.createLinearGradient(x, 0, x + size, 0)
      beam.addColorStop(0, tint(color, color, 0, 0))
      beam.addColorStop(0.5, tint(color, color, 0, 0.16))
      beam.addColorStop(1, tint(color, color, 0, 0))
      context.fillStyle = beam
      context.fillRect(x, 0, size, 256)
    }
    const fade = context.createLinearGradient(0, 0, 0, 256)
    fade.addColorStop(0, 'transparent')
    fade.addColorStop(0.25, 'black')
    fade.addColorStop(0.95, 'transparent')
    context.globalCompositeOperation = 'destination-in'
    context.fillStyle = fade
    context.fillRect(0, 0, 512, 256)
  })
}

export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const smooth = (value: number) => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}
