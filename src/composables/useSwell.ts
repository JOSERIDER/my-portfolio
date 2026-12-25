import { onMounted, onUnmounted, type Ref } from 'vue'

export interface Swell {
  /** Travel of the waves in radians. */
  phase: number
  /** Wave height, from 0 with reduced motion to 1 at rest and up to 2.4 while scrolling. */
  strength: number
  /** Signed push of the scroll, near -1 to 1. It overshoots once and settles at 0. */
  drift: number
  /** Milliseconds since this scene was last painted. Infinity means it must not ease. */
  elapsed: number
}
interface Scene {
  paint: (swell: Swell) => void
  painted: number
}

const calm: Swell = { phase: 0, strength: 0, drift: 0, elapsed: Infinity }
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const scenes = new Set<Scene>()
let frame = 0
let previous = 0
let phase = 0
let energy = 0
let position = 0
let drift = 0
let speed = 0

// One clock moves all the water on screen. Scrolling pushes the waves along and
// raises them, then the sea settles into a slow swell.
function tick(now: number) {
  frame = scenes.size ? requestAnimationFrame(tick) : 0
  const elapsed = Math.min(100, now - previous)
  // At rest, fewer frames are enough for the slow swell. Skipping only gaps under 19 ms keeps it
  // above 24 frames per second on any display, also on those that refresh at 48 Hz.
  const resting = energy < 0.02 && Math.abs(drift) < 0.002
  if (resting && window.scrollY === position && elapsed < 19) return
  previous = now
  const travel = (window.scrollY - position) / window.innerHeight
  position = window.scrollY
  const push = Math.min(1, (Math.abs(travel) / Math.max(1, elapsed)) * 900)
  energy += (push - energy) * (1 - Math.exp(-elapsed / (push > energy ? 140 : 900)))
  // Limit the travel so that anchor jumps do not spin the waves.
  phase += elapsed * 0.0007 + Math.min(0.12, Math.max(-0.12, travel)) * 5
  // An underdamped spring gives the content that follows the scroll its inertia.
  const step = elapsed / 1000
  speed += Math.min(0.12, Math.max(-0.12, travel)) * 26 - (70 * drift + 9 * speed) * step
  drift += speed * step
  const strength = 1 + energy * 1.4
  for (const scene of scenes) {
    const since = scene.painted ? now - scene.painted : Infinity
    scene.painted = now
    scene.paint({ phase, strength, drift, elapsed: since })
  }
}

export function useSwell(target: Readonly<Ref<Element | null>>, paint: (swell: Swell) => void) {
  const scene: Scene = { paint, painted: 0 }
  let visible = false

  function update() {
    if (visible && !reducedMotion.matches) {
      if (scenes.has(scene)) return
      scene.painted = 0
      scenes.add(scene)
      if (!frame) {
        previous = performance.now()
        position = window.scrollY
        frame = requestAnimationFrame(tick)
      }
    } else {
      scenes.delete(scene)
      if (reducedMotion.matches) paint(calm)
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    update()
  })
  onMounted(() => {
    if (target.value) observer.observe(target.value)
    reducedMotion.addEventListener('change', update)
  })
  onUnmounted(() => {
    observer.disconnect()
    scenes.delete(scene)
    reducedMotion.removeEventListener('change', update)
  })
  return {
    /** Repaint a scene whose content changed while motion is reduced. */
    refresh: () => {
      if (reducedMotion.matches) paint(calm)
    },
  }
}
