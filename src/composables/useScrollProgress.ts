import { onMounted, onUnmounted, ref, type Ref } from 'vue'
import { ramp } from '@/utils/animation'

// Stop positions are fractions of the scrollable distance, in data order.
export function useScrollProgress(
  scene: Ref<HTMLElement | null>,
  stage: Ref<HTMLElement | null>,
  stops: readonly number[],
) {
  const progress = ref(0)
  const stopIndex = ref(0)
  let frame = 0
  let distance = 0

  function measure() {
    frame = 0
    if (!scene.value || !stage.value) return
    distance = scene.value.offsetHeight - stage.value.offsetHeight
    const value = distance > 0 ? ramp(-scene.value.getBoundingClientRect().top, 0, distance) : 0
    progress.value = value
    stopIndex.value = stops.reduce(
      (nearest, stop, i) =>
        Math.abs(stop - value) < Math.abs(stops[nearest]! - value) ? i : nearest,
      0,
    )
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure)
  }
  function scrollToStop(index: number) {
    const stop = stops[index]
    if (stop === undefined || !scene.value || distance <= 0) return
    window.scrollBy({ top: scene.value.getBoundingClientRect().top + distance * stop })
  }
  const observer = new ResizeObserver(schedule)
  onMounted(() => {
    if (!scene.value || !stage.value) return
    observer.observe(scene.value)
    observer.observe(stage.value)
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
  })
  onUnmounted(() => {
    observer.disconnect()
    window.removeEventListener('scroll', schedule)
    cancelAnimationFrame(frame)
  })
  return { progress, stopIndex, scrollToStop }
}
