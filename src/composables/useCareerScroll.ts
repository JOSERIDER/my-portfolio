import { onMounted, ref, type Ref } from 'vue'
import { setCssVars } from '@/utils/cssVars'
import { clamp, smoothstep } from '@/utils/math'
import { useEventListener } from './useEventListener'
import { useResizeObserver } from './useResizeObserver'

/** Turn the scroll of the sticky track into the selected milestone and the place between them. */
export function useCareerScroll(
  track: Readonly<Ref<HTMLElement | null>>,
  count: number,
  finalCrest: number,
) {
  const selected = ref(0)
  // Continuous place between milestones. Each wave rests at its stop before it travels on.
  const position = ref(0)
  let start = 0
  let distance = 0
  let diveStart = 0
  let diveLength = 0
  let lastProgress = -1

  function update() {
    if (!distance || !track.value) return
    const progress = clamp((window.scrollY - start) / distance)
    if (progress === lastProgress) return
    lastProgress = progress
    selected.value = Math.min(count - 1, Math.floor(progress * count))
    const place = clamp((progress * count - 0.5) / (count - 1)) * (count - 1)
    const between = place % 1
    position.value = Math.floor(place) + smoothstep(between, 0.18, 0.82)
    // Text lifts away as the next milestone approaches, then rises from below once it takes over.
    const turn = between - 0.5
    const calm = between ? clamp(Math.abs(turn) / 0.14) : 1
    setCssVars(track.value, {
      '--journey': progress,
      '--calm': calm,
      '--turn': -Math.sign(turn) * (1 - calm),
    })
  }

  function measure() {
    const element = track.value
    if (!element) return
    const previousDepth = diveLength ? (window.scrollY - diveStart) / diveLength : 0
    const bounds = element.getBoundingClientRect()
    start = bounds.top + window.scrollY
    distance = parseFloat(getComputedStyle(element, '::after').height) || 0
    // The final wave leaves the sticky track before the dive starts.
    const panelHeight = bounds.height - distance
    const seaHeight = element.querySelector<HTMLElement>('.sea')?.offsetHeight ?? panelHeight
    diveStart =
      start + distance + panelHeight - seaHeight * (1 - finalCrest / 100) - window.innerHeight * 0.2
    diveLength = parseFloat(getComputedStyle(element.parentElement!).paddingBottom)
    // Resizing in the middle of the dive keeps its depth.
    if (previousDepth > 0 && previousDepth < 1) {
      window.scrollTo({ top: diveStart + previousDepth * diveLength, behavior: 'instant' })
    }
    lastProgress = -1
    update()
  }

  function choose(index: number) {
    selected.value = index
    if (!distance) return
    // Jump to the middle of the chosen stop without replaying intermediate jobs.
    window.scrollTo({ top: start + distance * ((index + 0.5) / count), behavior: 'instant' })
  }

  useResizeObserver(() => [track.value, document.documentElement], measure)
  useEventListener(window, 'scroll', update)
  onMounted(measure)
  return { selected, position, choose }
}
