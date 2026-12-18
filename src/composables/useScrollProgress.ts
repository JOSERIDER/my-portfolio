import { onMounted, onUnmounted, ref, type Ref } from 'vue'
import { ramp } from '@/utils/animation'

// All nearby scenes read geometry in the same frame, before Vue patches the DOM.
const activeScenes = new Set<() => void>()
let frame: number | undefined

function scheduleMeasurements() {
  if (frame !== undefined) return
  frame = requestAnimationFrame(() => {
    frame = undefined
    activeScenes.forEach((measure) => measure())
  })
}

export function useScrollProgress(
  scene: Ref<HTMLElement | null>,
  stage: Ref<HTMLElement | null>,
  stops: readonly number[],
) {
  const progress = ref(0)
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let distance = 1

  function measure() {
    if (!scene.value) return
    const fraction = ramp(-scene.value.getBoundingClientRect().top, 0, distance)
    const stop = Math.round(fraction * (stops.length - 1))
    progress.value = reducedMotion.matches ? (stops[stop] ?? fraction) : fraction
  }

  function resize() {
    if (!scene.value || !stage.value) return
    distance = Math.max(1, scene.value.offsetHeight - stage.value.offsetHeight)
    measure()
  }

  function deactivate() {
    activeScenes.delete(measure)
    if (activeScenes.size) return
    window.removeEventListener('scroll', scheduleMeasurements)
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
  }

  const sizeObserver = new ResizeObserver(resize)
  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        activeScenes.add(measure)
        window.addEventListener('scroll', scheduleMeasurements, { passive: true })
      } else {
        deactivate()
      }
      measure()
    },
    { rootMargin: '250px 0px' },
  )

  onMounted(() => {
    if (!scene.value || !stage.value) return
    resize()
    sizeObserver.observe(scene.value)
    sizeObserver.observe(stage.value)
    visibilityObserver.observe(scene.value)
    reducedMotion.addEventListener('change', measure)
  })

  onUnmounted(() => {
    deactivate()
    sizeObserver.disconnect()
    visibilityObserver.disconnect()
    reducedMotion.removeEventListener('change', measure)
  })

  return progress
}
