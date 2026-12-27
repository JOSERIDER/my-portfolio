import { ref } from 'vue'
import { useEventListener } from './useEventListener'
import { useResizeObserver } from './useResizeObserver'

/** Tells when the menu has left Home behind, when its bar shows and which section is on screen. */
export function useSiteBar(ids: readonly string[]) {
  const compact = ref(false)
  // The bar waits above the screen until the page has moved far enough.
  const tucked = ref(false)
  const active = ref<string>()
  let compactFrom = 0
  let shownFrom = 0
  let sections: { id: string; start: number }[] = []

  function update() {
    compact.value = window.scrollY > compactFrom
    tucked.value = compact.value && window.scrollY <= shownFrom
    active.value = sections.filter(({ start }) => start <= window.scrollY).at(-1)?.id
  }

  // Cache document coordinates. A scroll frame only reads the scroll offset.
  function measure() {
    shownFrom = window.innerHeight * 0.2
    // The menu of Home, 44px tall and at most 3.5% from the top, is off screen by then.
    compactFrom = Math.min(shownFrom, window.innerHeight * 0.035 + 44)
    // A section becomes current when it crosses the middle of the screen.
    const middle = window.innerHeight / 2
    sections = ids.flatMap((id) => {
      const section = document.getElementById(id)
      if (!section) return []
      return { id, start: section.getBoundingClientRect().top + window.scrollY - middle }
    })
    update()
  }

  useResizeObserver(() => [document.documentElement], measure)
  useEventListener(window, 'scroll', update)
  useEventListener(window, 'resize', measure)
  return { compact, tucked, active }
}
