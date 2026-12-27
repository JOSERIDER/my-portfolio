import { onMounted, onUnmounted, type Ref } from 'vue'
import { setCssVars } from '@/utils/cssVars'
import { clamp, lerp, smoothstep } from '@/utils/math'
import { reducedMotion } from '@/utils/reducedMotion'
import { useEventListener } from './useEventListener'
import { useResizeObserver } from './useResizeObserver'

type Parts = NonNullable<ReturnType<typeof findParts>>
type Geometry = ReturnType<typeof measureParts>

const px = (value: number) => value + 'px'
const showWhen = (element: HTMLElement, visible: boolean) => {
  element.style.visibility = visible ? 'visible' : 'hidden'
}

function findParts(root: HTMLElement) {
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)
  const home = find('.home')
  const scene = find('.approach')
  const phrase = find('.approach h2')
  const word = find('.approach .ahead')
  const about = find('.about')
  const title = find('.about h2')
  const arrival = find('.portrait-anchor')
  if (!home || !scene || !phrase || !word || !about || !title || !arrival) return
  const sky = scene.querySelectorAll<HTMLElement>('.night, .landscape, .clouds')
  return { root, home, scene, phrase, word, about, title, arrival, sky }
}

/** Distance from an ancestor. Unlike the bounds, it ignores the transforms of the element. */
function offsetWithin(ancestor: HTMLElement, element: HTMLElement) {
  let left = 0
  let top = 0
  let current: Element | null = element
  while (current instanceof HTMLElement && current !== ancestor) {
    left += current.offsetLeft
    top += current.offsetTop
    current = current.offsetParent
  }
  return { left, top }
}

function measureParts({ scene, phrase, word, about, title, arrival }: Parts) {
  const width = scene.clientWidth
  const height = scene.clientHeight
  const font = getComputedStyle(phrase)
  const lineHeight = parseFloat(font.lineHeight)
  const lines = Math.round(phrase.offsetHeight / lineHeight)
  // Grow from the gap between two lines, so the letters part around the center of the screen.
  const originX = phrase.offsetWidth / 2
  const originY = Math.floor(lines / 2) * lineHeight
  return {
    // The scene ends where About arrives. The stage stays pinned a little longer for reading.
    span: parseFloat(getComputedStyle(arrival).top),
    width,
    height,
    phrase: {
      originX,
      originY,
      // From its place to the center of the screen.
      panX: width / 2 - phrase.offsetLeft - originX,
      panY: height / 2 - phrase.offsetTop - originY,
      maxScale: height / (0.3 * parseFloat(font.fontSize)),
    },
    word: {
      width: word.offsetWidth,
      height: word.offsetHeight,
      maxScale: (width * (width < 900 ? 0.84 : 0.6)) / word.offsetWidth,
    },
    title: offsetWithin(about, title),
  }
}

// Every range below is a part of the progress of the opening, from 0 to 1.

/** Home sinks behind the ridges. */
function drawHome({ home }: Parts, progress: number) {
  home.inert = progress > 0.08
  showWhen(home, progress < 0.25)
  setCssVars(home, {
    '--climb': smoothstep(progress, 0, 0.25),
    '--chrome': 1 - smoothstep(progress, 0, 0.075),
  })
}

/** Dawn breaks behind the phrase, whose letters grow until they leave the screen. */
function drawApproach({ scene, phrase, sky }: Parts, geometry: Geometry, progress: number) {
  const enter = smoothstep(progress, 0, 0.25)
  const flight = smoothstep(progress, 0.4, 0.6)
  const pan = smoothstep(progress, 0.3, 0.6)
  // The letters start growing slowly and leave the screen at full speed.
  const zoom = clamp((progress - 0.26) / 0.46) ** 2
  const arrivalScale = 0.8 + 0.2 * smoothstep(progress, 0.12, 0.25)

  showWhen(scene, progress > 0 && progress < 0.86)
  phrase.style.visibility = progress >= 0.72 ? 'hidden' : ''
  // Large transparent layers still cost a frame, so drop them once the camera is past.
  for (const layer of sky) layer.style.visibility = flight === 1 ? 'hidden' : ''
  setCssVars(scene, {
    '--dawn': smoothstep(progress, 0.14, 0.44),
    '--flight': flight,
    '--daylight': smoothstep(progress, 0.12, 0.3) * (1 - flight),
    '--edge': px(geometry.height * (1 - 1.6 * enter)),
    '--zoom': arrivalScale * geometry.phrase.maxScale ** zoom,
    '--pan-x': px(geometry.phrase.panX * pan),
    '--pan-y': px(geometry.phrase.panY * pan),
  })
  // The silhouette is a costly mask, so drop it as soon as it has covered Home.
  if (progress > 0.72) scene.style.mask = daylightMask(smoothstep(progress, 0.72, 0.86))
  else scene.style.mask = enter === 1 ? 'none' : ''
}

/** Uncover About from below with a soft edge that spans a quarter of the screen. */
function daylightMask(amount: number) {
  const horizon = lerp(-25, 100, amount)
  const stops = [0, 0.25, 0.5, 0.75, 1].map(
    (t) => `rgb(0 0 0 / ${smoothstep(t)}) ${horizon + 25 * t}%`,
  )
  return `linear-gradient(to top, ${stops.join(', ')})`
}

/** The word behind the letters and the title of About share one position, so the daylight that
 *  uncovers About swaps them without a visible cut. */
function drawTitle({ word, title }: Parts, geometry: Geometry, progress: number) {
  const { left, top } = geometry.title
  const settle = smoothstep(progress, 0.83, 0.94)
  const scale = geometry.word.maxScale * (0.4 + 0.6 * smoothstep(progress, 0.46, 0.74))
  // From the center of the screen to the place of the title.
  const x = ((geometry.width - geometry.word.width * scale) / 2 - left) * (1 - settle)
  const y = ((geometry.height - geometry.word.height * scale) / 2 - top) * (1 - settle)
  const transform = `translate(${px(x)}, ${px(y)}) scale(${lerp(scale, 1, settle)})`
  word.style.transform = transform
  title.style.transform = transform
  word.style.opacity = String(smoothstep(progress, 0.46, 0.58))
}

function drawAbout({ about }: Parts, progress: number) {
  const arrival = smoothstep(progress, 0.9, 0.98)
  about.inert = progress < 0.97
  // Keep About out of the strip that appears when a mobile browser hides its toolbar.
  showWhen(about, progress >= 0.72)
  setCssVars(about, { '--biography': arrival, '--portrait': arrival })
}

/** Drive the scenes from Home to About with the scroll. */
export function useOpening(opening: Readonly<Ref<HTMLElement | null>>) {
  let parts: Parts | undefined
  let geometry: Geometry | undefined
  let lastProgress = -1
  let frame = 0

  function draw() {
    if (!parts || !geometry) return
    const progress = clamp(window.scrollY / geometry.span)
    if (progress === lastProgress) return
    lastProgress = progress
    drawHome(parts, progress)
    drawApproach(parts, geometry, progress)
    drawTitle(parts, geometry, progress)
    drawAbout(parts, progress)
  }

  function schedule() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      draw()
    })
  }

  function reset({ home, scene, phrase, word, about, title, sky }: Parts) {
    geometry = undefined
    home.inert = about.inert = false
    for (const element of [home, scene, phrase, word, about, title, ...sky])
      element.removeAttribute('style')
  }

  function measure() {
    if (!parts) return
    if (reducedMotion.matches) return reset(parts)
    geometry = measureParts(parts)
    parts.word.style.left = px(geometry.title.left)
    parts.word.style.top = px(geometry.title.top)
    setCssVars(parts.scene, {
      '--origin-x': px(geometry.phrase.originX),
      '--origin-y': px(geometry.phrase.originY),
    })
    lastProgress = -1
    draw()
  }

  onMounted(() => {
    parts = opening.value ? findParts(opening.value) : undefined
    measure()
  })
  useResizeObserver(() => [parts?.root, parts?.scene, parts?.phrase, parts?.title], measure)
  useEventListener(window, 'scroll', schedule)
  useEventListener(reducedMotion, 'change', measure)
  onUnmounted(() => cancelAnimationFrame(frame))
}
