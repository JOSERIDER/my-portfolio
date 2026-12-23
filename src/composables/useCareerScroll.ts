import { onMounted, onUnmounted, ref, type Ref } from 'vue'
import { clampProgress } from './useParallax'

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
    if (!distance) return
    const progress = clampProgress((window.scrollY - start) / distance)
    if (progress === lastProgress) return
    lastProgress = progress
    selected.value = Math.min(count - 1, Math.floor(progress * count))
    const place = clampProgress((progress * count - 0.5) / (count - 1)) * (count - 1)
    const travel = clampProgress(((place % 1) - 0.18) / 0.64)
    position.value = Math.floor(place) + travel * travel * (3 - 2 * travel)
    // Text lifts away as the next milestone approaches, then rises from below once it takes over.
    const turn = (place % 1) - 0.5
    const calm = place % 1 ? clampProgress(Math.abs(turn) / 0.14) : 1
    track.value?.style.setProperty('--journey', String(progress))
    track.value?.style.setProperty('--calm', String(calm))
    track.value?.style.setProperty('--turn', String(-Math.sign(turn) * (1 - calm)))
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
    diveLength = element.parentElement
      ? parseFloat(getComputedStyle(element.parentElement).paddingBottom)
      : 0
    if (diveLength && previousDepth > 0 && previousDepth < 1) {
      window.scrollTo({ top: diveStart + previousDepth * diveLength, behavior: 'instant' })
    }
    lastProgress = -1
    update()
  }

  function choose(index: number) {
    selected.value = index
    if (distance) {
      // Jump to the middle of the chosen stop without replaying intermediate jobs.
      window.scrollTo({ top: start + distance * ((index + 0.5) / count), behavior: 'instant' })
    }
  }

  const observer = new ResizeObserver(measure)
  onMounted(() => {
    if (track.value) observer.observe(track.value)
    observer.observe(document.documentElement)
    window.addEventListener('scroll', update, { passive: true })
    measure()
  })
  onUnmounted(() => {
    observer.disconnect()
    window.removeEventListener('scroll', update)
  })
  return { selected, position, choose }
}
