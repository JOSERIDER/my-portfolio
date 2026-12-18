import { onMounted, onUnmounted, ref, type Ref } from 'vue'

export function useSummitLoop(scene: Ref<HTMLElement | null>) {
  const returning = ref(false)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let lastWheel = -Infinity
  let distance = -1
  let settled = false
  let timer: number
  let touchStart: number | undefined
  let transition: Animation | undefined

  function editingMessage() {
    const form = scene.value?.querySelector('form')
    return (
      form?.matches(':focus-within') ||
      Array.from(
        form?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea') ?? [],
      ).some((field) => field.value.length > 0)
    )
  }

  function atEnd() {
    return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  }

  async function restart() {
    if (returning.value || !scene.value) return
    const animate = atEnd() && !reduced.matches
    if (animate) {
      returning.value = true
      transition = scene.value.animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }],
        { duration: 1800, fill: 'forwards' },
      )
      await new Promise<void>((resolve) => setTimeout(resolve, 900))
      if (!scene.value) return
    }
    history.replaceState(history.state, '', '#inicio')
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.querySelector<HTMLElement>('#inicio')?.focus({ preventScroll: true })
    if (transition) {
      await transition.finished.catch(() => {})
      transition.cancel()
      transition = undefined
      returning.value = false
    }
  }

  function onScroll() {
    settled = false
    clearTimeout(timer)
    if (atEnd()) timer = window.setTimeout(() => (settled = true), 300)
  }

  // Ignore momentum from the gesture that brought the footer into view.
  function wheel(event: WheelEvent) {
    if (
      event.ctrlKey ||
      reduced.matches ||
      returning.value ||
      document.querySelector('header [aria-expanded="true"]')
    )
      return
    if (event.timeStamp - lastWheel > 300)
      distance = settled && atEnd() && !editingMessage() ? 0 : -1
    lastWheel = event.timeStamp
    if (!atEnd() || event.deltaY < 0) distance = -1
    if (distance < 0) return
    distance += event.deltaY * (event.deltaMode ? 16 : 1)
    if (distance >= 75) void restart()
  }

  function start(event: TouchEvent) {
    touchStart =
      settled && atEnd() && !editingMessage() && event.touches.length === 1
        ? event.touches[0]?.clientY
        : undefined
  }

  function end(event: TouchEvent) {
    const y = event.changedTouches[0]?.clientY
    if (
      !reduced.matches &&
      atEnd() &&
      touchStart !== undefined &&
      y !== undefined &&
      touchStart - y > 75
    )
      void restart()
    touchStart = undefined
  }

  onMounted(() => {
    onScroll()
    window.addEventListener('scroll', onScroll)
    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('touchstart', start, { passive: true })
    window.addEventListener('touchend', end)
  })
  onUnmounted(() => {
    clearTimeout(timer)
    window.removeEventListener('scroll', onScroll)
    transition?.cancel()
    window.removeEventListener('wheel', wheel)
    window.removeEventListener('touchstart', start)
    window.removeEventListener('touchend', end)
  })
  return { returning, restart }
}
