import { onMounted, onUnmounted } from 'vue'
import { sections } from '@/data/portfolio'

// Scroll to explore plays the opening scene instead, so its section is not here.
const targets = new Set<string>(
  sections.filter(({ id }) => id !== 'enfoque').map(({ id }) => '#' + id),
)
// The window starts as a pill in the middle of the fixed menu.
const pill = { width: 240, height: 40, radius: 20 }
// The corners stay round until the edges have almost arrived.
const landing = 0.92

/** Keyframes of the window, from the pill to the whole screen. */
function grow(): Keyframe[] {
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))
  const top = (bar - pill.height) / 2
  const side = (window.innerWidth - pill.width) / 2
  const bottom = window.innerHeight - top - pill.height
  const frame = (rest: number, radius: number) =>
    `inset(${top * rest}px ${side * rest}px ${bottom * rest}px round ${radius}px)`
  return [
    { clipPath: frame(1, pill.radius) },
    { clipPath: frame(1 - landing, pill.radius), offset: landing },
    { clipPath: frame(0, 0) },
  ]
}

/** Links to a section open it in a window that grows over the current view. */
export function useSectionWindow() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  function open(event: MouseEvent) {
    if (event.defaultPrevented || event.button) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element && event.target.closest('a')
    const hash = link && link.getAttribute('href')
    if (!hash || !targets.has(hash)) return
    // The link still jumps on its own without motion or in browsers without view transitions.
    if (reducedMotion.matches || !document.startViewTransition) return
    event.preventDefault()
    // The browser navigates, so the address, the history and the focus work as in any link.
    const transition = document.startViewTransition(() => location.assign(hash))
    transition.ready.then(
      () =>
        document.documentElement.animate(grow(), {
          duration: 850,
          easing: 'cubic-bezier(0.86, 0, 0.07, 1)',
          pseudoElement: '::view-transition-new(root)',
        }),
      // Another link replaced this transition, or the page is hidden. The jump happens anyway.
      () => {},
    )
  }

  onMounted(() => document.addEventListener('click', open))
  onUnmounted(() => document.removeEventListener('click', open))
}
