import { readContours, readOutline, surfacePoints } from './contour'
import { lerp } from './math'

export interface Shape {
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
    const outline = readOutline(path)
    return {
      outline: new Path2D(path),
      width,
      height,
      peak: Math.min(...surfacePoints(outline, outline.values).map(([, y]) => y)),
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

/** Apply an opacity to a hexadecimal color. */
export const fade = (color: string, opacity: number) =>
  `rgb(${channels(color).join(' ')} / ${opacity})`

/** Blend two hexadecimal colors. */
function blend(color: string, other: string, amount: number) {
  const target = channels(other)
  const mixed = channels(color).map((value, i) => Math.round(lerp(value, target[i]!, amount)))
  return '#' + mixed.map((value) => value.toString(16).padStart(2, '0')).join('')
}

/** The exported gradient of a shape, blended with a shade. */
export function shadeShape(
  context: CanvasRenderingContext2D,
  { from, to, stops, opacity }: Shape,
  shade: string,
  amount: number,
) {
  const gradient = context.createLinearGradient(...from, ...to)
  for (const stop of stops)
    gradient.addColorStop(
      stop.offset,
      fade(blend(stop.color, shade, amount), stop.opacity * opacity),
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
  gradient.addColorStop(0, color)
  gradient.addColorStop(0.35, fade(color, 0.42))
  gradient.addColorStop(1, fade(color, 0))
  return gradient
}

/** Paint a texture once so that scenes can stretch it instead of rebuilding its gradients. */
function createTexture(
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
export function createGlow(color: string) {
  return createTexture(64, 64, (context) => {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, color)
    gradient.addColorStop(0.18, fade(color, 0.8))
    gradient.addColorStop(1, fade(color, 0))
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
      beam.addColorStop(0, fade(color, 0))
      beam.addColorStop(0.5, fade(color, 0.16))
      beam.addColorStop(1, fade(color, 0))
      context.fillStyle = beam
      context.fillRect(x, 0, size, 256)
    }
    const veil = context.createLinearGradient(0, 0, 0, 256)
    veil.addColorStop(0, 'transparent')
    veil.addColorStop(0.25, 'black')
    veil.addColorStop(0.95, 'transparent')
    context.globalCompositeOperation = 'destination-in'
    context.fillStyle = veil
    context.fillRect(0, 0, 512, 256)
  })
}
