import { onMounted, onUnmounted } from 'vue'
import { setCssVars } from '@/utils/cssVars'
import { clamp } from '@/utils/math'
import { reducedMotion } from '@/utils/reducedMotion'
import { useEventListener } from './useEventListener'
import { useResizeObserver } from './useResizeObserver'

// Move the panels from JavaScript in browsers without CSS view timelines.
// Cache document coordinates. A scroll frame only reads the scroll offset.
export function useParallax() {
  if (CSS.supports('(animation-timeline: view()) and (animation-range: entry-crossing)')) return
  let updates: Array<() => void> = []
  let frame = 0

  function paint() {
    frame = 0
    for (const update of updates) update()
  }

  function schedule() {
    if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(paint)
  }

  function follow(panel: HTMLElement) {
    const viewport = window.innerHeight
    const bounds = panel.getBoundingClientRect()
    const top = bounds.top + window.scrollY
    const pinned = panel.classList.contains('pinned')
    const run = Math.max(1, bounds.height - viewport)
    let previous = -1
    return () => {
      const travelled = window.scrollY - top
      const pass = clamp((travelled + viewport) / (viewport + bounds.height))
      if (previous === pass) return
      previous = pass
      setCssVars(panel, { '--pass': pass })
      if (pinned) setCssVars(panel, { '--pin': clamp(travelled / run) })
    }
  }

  const panels = () => document.querySelectorAll<HTMLElement>('.panel')

  function measure() {
    updates = Array.from(panels(), follow)
    if (!reducedMotion.matches) paint()
  }

  useResizeObserver(panels, measure)
  useEventListener(window, 'scroll', schedule)
  useEventListener(window, 'resize', measure)
  useEventListener(reducedMotion, 'change', measure)
  onMounted(measure)
  onUnmounted(() => cancelAnimationFrame(frame))
}
