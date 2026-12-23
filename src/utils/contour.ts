export interface ColorStop {
  offset: string
  color: string
  opacity: string
}
export interface Contour {
  path: string
  opacity: string
  gradient: Record<string, string>
  stops: ColorStop[]
}

// Read every shape in an exported SVG, keeping the gradient that belongs to it.
export function readContours(source: string) {
  const svg = new DOMParser().parseFromString(source, 'image/svg+xml')
  const contours: Contour[] = Array.from(svg.querySelectorAll('path'), (path) => {
    const id = path.getAttribute('fill')?.match(/#(.+)\)/)?.[1]
    const gradient = svg.querySelector(`linearGradient[id="${id}"]`)
    return {
      path: path.getAttribute('d')!,
      opacity: path.getAttribute('opacity') ?? '1',
      gradient: Object.fromEntries(
        ['x1', 'y1', 'x2', 'y2', 'gradientUnits'].flatMap((name) => {
          const value = gradient?.getAttribute(name)
          return value ? [[name, value]] : []
        }),
      ),
      stops: Array.from(gradient?.querySelectorAll('stop') ?? [], (stop) => ({
        offset: stop.getAttribute('offset') ?? '0',
        color: stop.getAttribute('stop-color')!,
        opacity: stop.getAttribute('stop-opacity') ?? '1',
      })),
    }
  })
  return { viewBox: svg.documentElement.getAttribute('viewBox')!, contours }
}

export interface Outline {
  text: string[]
  values: number[]
  /** Index of the x coordinate for each y that floats on the surface, or -1. */
  floats: number[]
}

// Split a path into its numbers and the text around them. Points in M and C
// commands float, while the V and H commands that close the shape stay put.
export function readOutline(path: string): Outline {
  const text: string[] = []
  const values: number[] = []
  const floats: number[] = []
  let end = 0
  let pair = 0
  for (const match of path.matchAll(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)) {
    const between = path.slice(end, match.index)
    if (/[a-z]/i.test(between)) pair = /[MC]/.test(between) ? 0 : NaN
    text.push(between)
    floats.push(pair % 2 === 1 ? values.length - 1 : -1)
    values.push(Number(match[0]))
    pair++
    end = match.index + match[0].length
  }
  text.push(path.slice(end))
  return { text, values, floats }
}

// Two waves of different lengths travel together so the surface never repeats visibly.
export function swellAt(x: number, phase: number, height: number) {
  return (
    height *
    (0.64 * Math.sin((x * Math.PI) / 460 + phase) +
      0.36 * Math.sin((x * Math.PI) / 210 + phase * 1.6 + 1.9))
  )
}

export function drawOutline(
  { text, floats }: Outline,
  values: readonly number[],
  phase: number,
  height: number,
) {
  let path = ''
  for (let i = 0; i < values.length; i++) {
    const x = floats[i]!
    const value = x < 0 ? values[i]! : values[i]! + swellAt(values[x]!, phase, height)
    path += text[i]! + Math.round(value * 100) / 100
  }
  return path + text[values.length]!
}

// Foam gathers where the swell lifts the surface and tears into patches elsewhere.
// Returns the points of a polygon that hangs from the crest, `gap` units below it.
export function drawFoam(
  { floats }: Outline,
  values: readonly number[],
  phase: number,
  height: number,
  depth: number,
  gap = 0,
) {
  const crest: string[] = []
  const edge: string[] = []
  let point = 0
  for (let i = 0; i < values.length; i++) {
    const at = floats[i]!
    // Every third point lies on the curve. The other two are its handles.
    if (at < 0 || point++ % 3) continue
    const x = values[at]!
    const y = values[i]! + swellAt(x, phase, height) + gap
    const patch =
      0.5 * Math.sin(x * 0.019 + phase * 0.9 + gap) + 0.3 * Math.sin(x * 0.053 - phase * 1.7)
    const thickness = Math.max(0, 0.2 + patch - 0.45 * swellAt(x, phase, 1)) * depth
    crest.push(x.toFixed(1) + ',' + y.toFixed(1))
    edge.push(x.toFixed(1) + ',' + (y + thickness).toFixed(1))
  }
  return crest.join(' ') + ' ' + edge.reverse().join(' ')
}
