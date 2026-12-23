import { onMounted, onUnmounted, type Ref } from 'vue'
import { clamp } from '@/utils/scenery'
import { useSwell, type Swell } from './useSwell'

export interface CanvasScene extends Swell {
  /** Size of the stage in CSS pixels. The canvas may extend above it or start below its top. */
  width: number
  height: number
  viewport: number
  /** Progress of the pinned panel, from 0 to 1. */
  pin: number
  /** Distance from the top of the panel to the top of the viewport, in CSS pixels. */
  top: number
}

// A landscape needs less detail than text. This keeps the cost of a frame stable on dense screens.
const maxDensity = 1.5
const maxPixels = 3_200_000

// Paint a whole landscape on one surface. The scroll position comes from cached document
// coordinates, so a frame never reads the layout.
export function useCanvasScene(
  canvas: Readonly<Ref<HTMLCanvasElement | null>>,
  paint: (context: CanvasRenderingContext2D, scene: CanvasScene) => void,
) {
  let context: CanvasRenderingContext2D | null = null
  let last: Swell | undefined
  let density = 1
  let offset = 0
  let start = 0
  let run = 1
  let width = 0
  let height = 0

  function draw(swell: Swell) {
    last = swell
    if (!context || !width) return
    const top = start - window.scrollY
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.clearRect(0, 0, context.canvas.width, context.canvas.height)
    // Scenes draw in stage coordinates.
    context.setTransform(density, 0, 0, density, 0, -offset * density)
    context.globalAlpha = 1
    paint(context, {
      ...swell,
      width,
      height,
      viewport: window.innerHeight,
      pin: clamp(-top / run),
      top,
    })
  }

  function measure() {
    const element = canvas.value
    const stage = element?.parentElement
    const panel = element?.closest<HTMLElement>('.pinned')
    if (!element || !stage || !panel) return
    const bounds = panel.getBoundingClientRect()
    start = bounds.top + window.scrollY
    run = Math.max(1, bounds.height - window.innerHeight)
    width = element.clientWidth
    height = stage.clientHeight
    offset = element.offsetTop
    density = Math.min(
      maxDensity,
      window.devicePixelRatio,
      Math.sqrt(maxPixels / Math.max(1, width * window.innerHeight)),
    )
    const columns = Math.round(width * density)
    const rows = Math.round(element.clientHeight * density)
    // Setting the size clears the surface, even when it does not change.
    if (element.width !== columns || element.height !== rows) {
      element.width = columns
      element.height = rows
    }
    if (last) draw(last)
  }

  useSwell(canvas, draw)
  const observer = new ResizeObserver(measure)
  onMounted(() => {
    const element = canvas.value
    if (!element) return
    context = element.getContext('2d')
    observer.observe(element)
    // Content above the panel can move it without changing its size.
    observer.observe(document.documentElement)
    measure()
  })
  onUnmounted(() => observer.disconnect())
}
