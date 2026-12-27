import { onUnmounted, type Ref } from 'vue'
import { reducedMotion } from '@/utils/reducedMotion'
import { useEventListener } from './useEventListener'

const radius = 145
const maxShift = 58

/** Push the stars of a sky away from the mouse while it moves over the panel. */
export function useStarRepulsion(sky: Readonly<Ref<HTMLElement | null>>) {
  let frame = 0
  const panel = () => sky.value?.parentElement
  const stars = () => Array.from(sky.value?.querySelectorAll('i') ?? [])

  function reset() {
    cancelAnimationFrame(frame)
    for (const star of stars()) star.style.translate = ''
  }

  function repel(clientX: number, clientY: number) {
    const bounds = sky.value!.getBoundingClientRect()
    const x = clientX - bounds.left
    const y = clientY - bounds.top
    // Measure from resting positions so displaced stars never chase the cursor.
    const shifts = stars().map((star) => {
      const cell = star.parentElement!
      const dx = cell.offsetLeft + star.offsetLeft + star.offsetWidth / 2 - x
      const dy = cell.offsetTop + star.offsetTop + star.offsetHeight / 2 - y
      const distance = Math.hypot(dx, dy)
      if (distance >= radius) return { star, translate: '' }
      const shift = maxShift * (1 - distance / radius) ** 2
      const angle = Math.atan2(dy, dx)
      return { star, translate: `${Math.cos(angle) * shift}px ${Math.sin(angle) * shift}px` }
    })
    // Write after every read, so the browser computes the layout once.
    for (const { star, translate } of shifts) star.style.translate = translate
  }

  function move({ pointerType, clientX, clientY }: PointerEvent) {
    if (pointerType !== 'mouse' || reducedMotion.matches) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => repel(clientX, clientY))
  }

  useEventListener(panel, 'pointermove', move)
  useEventListener(panel, 'pointerleave', reset)
  useEventListener(reducedMotion, 'change', reset)
  onUnmounted(() => cancelAnimationFrame(frame))
}
