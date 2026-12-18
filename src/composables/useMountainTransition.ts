import { onMounted, onUnmounted, type Ref } from 'vue'

// Measure the two resting positions only when layout changes. The view timeline
// handles scrolling, including the moment the sticky trail leaves the viewport.
export function useMountainTransition(container: Ref<HTMLElement | null>) {
  let observer: ResizeObserver | undefined

  onMounted(() => {
    const root = container.value
    const stage = root?.querySelector<HTMLElement>('.expedition')
    const trail = stage?.querySelector<HTMLElement>('.terrain')
    const skills = root?.querySelector<HTMLElement>('#habilidades')
    const mountain = skills?.querySelector<HTMLElement>('.mountain')
    if (!root || !stage || !trail || !skills || !mountain) return

    observer = new ResizeObserver(() => {
      const start = trail.getBoundingClientRect()
      const end = mountain.getBoundingClientRect()
      if (!start.width || !end.width) return
      const x = end.left - start.left
      const y =
        stage.getBoundingClientRect().bottom -
        start.top +
        end.top -
        skills.getBoundingClientRect().top
      root.style.setProperty('--crossing-x', x + 'px')
      root.style.setProperty('--crossing-y', y + 'px')
      root.style.setProperty('--crossing-scale', String(end.width / start.width))
      root.classList.add('crossing')
    })
    for (const element of [stage, trail, skills, mountain]) observer.observe(element)
  })

  onUnmounted(() => observer?.disconnect())
}
