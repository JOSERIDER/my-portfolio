import { onMounted, onUnmounted, ref } from 'vue'

/** Tells when the menu has left Home behind, when its bar shows and which section is on screen. */
export function useSiteBar(ids: readonly string[]) {
  const compact = ref(false)
  // The bar waits above the screen until the page has moved far enough.
  const tucked = ref(false)
  const active = ref<string>()
  let cleared = 0
  let edge = 0
  let tops: { id: string; top: number }[] = []

  function update() {
    compact.value = window.scrollY > cleared
    tucked.value = compact.value && window.scrollY <= edge
    active.value = tops.filter(({ top }) => top <= window.scrollY).at(-1)?.id
  }

  // Cache document coordinates. A scroll frame only reads the scroll offset.
  function measure() {
    edge = window.innerHeight * 0.2
    // The menu of Home, 44px tall and at most 3.5% from the top, is off screen by then.
    cleared = Math.min(edge, window.innerHeight * 0.035 + 44)
    // A section becomes current when it crosses the middle of the screen.
    const middle = window.innerHeight / 2
    tops = ids.flatMap((id) => {
      const section = document.getElementById(id)
      return section
        ? { id, top: section.getBoundingClientRect().top + window.scrollY - middle }
        : []
    })
    update()
  }

  const observer = new ResizeObserver(measure)
  onMounted(() => {
    observer.observe(document.documentElement)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
  })
  onUnmounted(() => {
    observer.disconnect()
    window.removeEventListener('scroll', update)
    window.removeEventListener('resize', measure)
  })
  return { compact, tucked, active }
}
