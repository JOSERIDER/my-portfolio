import { onMounted, onUnmounted } from 'vue'

export const clampProgress = (value: number) => Math.min(1, Math.max(0, value))

// Move the panels from JavaScript in browsers without CSS view timelines.
// Cache document coordinates. A scroll frame only reads the scroll offset.
export function useParallax() {
  if (CSS.supports('(animation-timeline: view()) and (animation-range: entry-crossing)')) return
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
  let scenes: Array<() => void> = []
  let frame = 0

  function paint() {
    frame = 0
    for (const update of scenes) update()
  }

  function schedule() {
    if (!frame && motion.matches) frame = requestAnimationFrame(paint)
  }

  const observer = new ResizeObserver(measure)
  function measure() {
    const height = window.innerHeight
    scenes = Array.from(document.querySelectorAll<HTMLElement>('.panel'), (panel) => {
      const bounds = panel.getBoundingClientRect()
      const top = bounds.top + window.scrollY
      const pinned = panel.classList.contains('pinned')
      const run = Math.max(1, bounds.height - height)
      let previous = -1
      return () => {
        const y = window.scrollY - top
        const progress = clampProgress((y + height) / (height + bounds.height))
        if (previous === progress) return
        previous = progress
        panel.style.setProperty('--pass', String(progress))
        if (pinned) panel.style.setProperty('--pin', String(clampProgress(y / run)))
      }
    })
    if (motion.matches) paint()
  }

  onMounted(() => {
    document.querySelectorAll('.panel').forEach((panel) => observer.observe(panel))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    motion.addEventListener('change', measure)
    measure()
  })
  onUnmounted(() => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', measure)
    motion.removeEventListener('change', measure)
  })
}
