import { onMounted, onUnmounted, type Ref } from 'vue'
import { clampProgress } from './useParallax'

function ease(value: number, start: number, end: number) {
  const t = clampProgress((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

// Uncover About from below with a soft edge that spans a quarter of the screen.
function daylight(horizon: number) {
  const stops = [0, 0.25, 0.5, 0.75, 1].map(
    (t) => `rgb(0 0 0 / ${ease(t, 0, 1)}) ${horizon + 25 * t}%`,
  )
  return `linear-gradient(to top, ${stops.join(', ')})`
}

export function useOpening(opening: Readonly<Ref<HTMLElement | null>>) {
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
  let cleanup: (() => void) | undefined
  function connect() {
    const root = opening.value
    const home = root?.querySelector<HTMLElement>('.home')
    const scene = root?.querySelector<HTMLElement>('.approach')
    const phrase = scene?.querySelector<HTMLElement>('h2')
    const about = root?.querySelector<HTMLElement>('.about')
    const title = about?.querySelector<HTMLElement>('h2')
    const word = scene?.querySelector<HTMLElement>('.ahead')
    const arrival = root?.querySelector<HTMLElement>('.portrait-anchor')
    if (!root || !home || !scene || !phrase || !about || !title || !word || !arrival) return

    const sky = scene.querySelectorAll<HTMLElement>('.night, .landscape, .clouds')
    let draw = () => {}
    let frame = 0
    function schedule() {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          draw()
        })
    }
    const measure = () => {
      if (!motion.matches) {
        draw = () => {}
        home.inert = about.inert = false
        for (const el of [home, scene, phrase, about, title, word, ...sky])
          el.removeAttribute('style')
        return
      }
      // The scene ends where About arrives. The stage stays pinned a little longer for reading.
      const span = parseFloat(getComputedStyle(arrival).top)
      const width = scene.clientWidth
      const height = scene.clientHeight
      const font = getComputedStyle(phrase)
      const line = parseFloat(font.lineHeight)
      // Grow from the gap between two lines, so the letters part around the center of the screen.
      const x = phrase.offsetWidth / 2
      const y = Math.floor(Math.round(phrase.offsetHeight / line) / 2) * line
      const centerX = phrase.offsetLeft + x
      const centerY = phrase.offsetTop + y
      const maxScale = height / (0.3 * parseFloat(font.fontSize))
      // Offsets stay independent of the transform of the title.
      let left = 0
      let top = 0
      for (
        let el: HTMLElement | null = title;
        el && el !== about && about.contains(el);
        el = el.offsetParent as HTMLElement | null
      ) {
        left += el.offsetLeft
        top += el.offsetTop
      }
      const fullSize = (width * (width < 900 ? 0.84 : 0.6)) / word.offsetWidth
      const px = (value: number) => value + 'px'
      word.style.left = px(left)
      word.style.top = px(top)
      scene.style.setProperty('--origin-x', px(x))
      scene.style.setProperty('--origin-y', px(y))
      let last = -1
      draw = () => {
        const p = clampProgress(window.scrollY / span)
        if (last === p) return
        last = p
        const enter = ease(p, 0, 0.25)
        // The letters start growing slowly and leave the screen at full speed.
        const zoom = clampProgress((p - 0.26) / 0.46) ** 2
        const settle = ease(p, 0.83, 0.94)
        home.inert = p > 0.08
        about.inert = p < 0.97
        // Keep About out of the strip that appears when a mobile browser hides its toolbar.
        about.style.visibility = p < 0.72 ? 'hidden' : 'visible'
        home.style.visibility = p >= 0.25 ? 'hidden' : 'visible'
        home.style.setProperty('--climb', String(enter))
        home.style.setProperty('--chrome', String(1 - ease(p, 0, 0.075)))
        scene.style.visibility = p === 0 || p >= 0.86 ? 'hidden' : 'visible'
        const flight = ease(p, 0.4, 0.6)
        // Large transparent layers still cost a frame, so drop them once the camera is past.
        for (const el of sky) el.style.visibility = flight === 1 ? 'hidden' : ''
        scene.style.setProperty('--dawn', String(ease(p, 0.14, 0.44)))
        scene.style.setProperty('--flight', String(flight))
        scene.style.setProperty('--daylight', String(ease(p, 0.12, 0.3) * (1 - flight)))
        scene.style.setProperty('--edge', px(height * (1 - 1.6 * enter)))
        const scale = (0.8 + 0.2 * ease(p, 0.12, 0.25)) * Math.pow(maxScale, zoom)
        const pan = ease(p, 0.3, 0.6)
        scene.style.setProperty('--zoom', String(scale))
        scene.style.setProperty('--pan-x', px((width / 2 - centerX) * pan))
        scene.style.setProperty('--pan-y', px((height / 2 - centerY) * pan))
        phrase.style.visibility = p >= 0.72 ? 'hidden' : ''
        // The word behind the letters and the title of About share one position, so the
        // daylight that uncovers About swaps them without a visible cut.
        const size = fullSize * (0.4 + 0.6 * ease(p, 0.46, 0.74))
        const scaled = size + (1 - size) * settle
        const shiftX = ((width - word.offsetWidth * size) / 2 - left) * (1 - settle)
        const shiftY = ((height - word.offsetHeight * size) / 2 - top) * (1 - settle)
        word.style.transform = title.style.transform =
          'translate(' + px(shiftX) + ',' + px(shiftY) + ') scale(' + scaled + ')'
        word.style.opacity = String(ease(p, 0.46, 0.58))
        const horizon = -25 + 125 * ease(p, 0.72, 0.86)
        // The silhouette is a costly mask, so drop it as soon as it has covered Home.
        scene.style.mask = p > 0.72 ? daylight(horizon) : enter === 1 ? 'none' : ''
        about.style.setProperty('--biography', String(ease(p, 0.9, 0.98)))
        about.style.setProperty('--portrait', String(ease(p, 0.9, 0.98)))
      }
      draw()
    }
    const observer = new ResizeObserver(measure)
    for (const el of [scene, phrase, title, root]) observer.observe(el)
    window.addEventListener('scroll', schedule, { passive: true })
    motion.addEventListener('change', measure)
    measure()
    cleanup = () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      motion.removeEventListener('change', measure)
      cancelAnimationFrame(frame)
    }
  }
  onMounted(connect)
  onUnmounted(() => cleanup?.())
}
