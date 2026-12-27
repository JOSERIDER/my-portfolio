import { onMounted, onUnmounted, ref, type Ref } from 'vue'
import { reducedMotion } from '@/utils/reducedMotion'

const between = (min: number, max: number) => min + Math.random() * (max - min)

/** Cross the sky every 15 to 30 seconds. A rare surprise, and only for someone who can see it. */
export function useShootingStar(sky: Readonly<Ref<HTMLElement | null>>) {
  const star = ref<{ left: string; top: string; rotate: string }>()
  let timer: number

  function isVisible(element: HTMLElement) {
    if (document.hidden) return false
    const { top, bottom } = element.getBoundingClientRect()
    if (bottom <= 0 || top >= window.innerHeight) return false
    return getComputedStyle(element).visibility !== 'hidden'
  }

  function launch() {
    if (!sky.value || reducedMotion.matches || !isVisible(sky.value)) return
    const rightward = Math.random() < 0.5
    const angle = between(12, 40)
    star.value = {
      left: (rightward ? between(8, 58) : between(42, 92)) + '%',
      top: between(5, 17) + '%',
      rotate: (rightward ? angle : 180 - angle) + 'deg',
    }
  }

  function schedule() {
    timer = window.setTimeout(
      () => {
        schedule()
        launch()
      },
      between(15_000, 30_000),
    )
  }

  onMounted(schedule)
  onUnmounted(() => window.clearTimeout(timer))
  return star
}
