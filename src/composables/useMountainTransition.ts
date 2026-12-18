import { onMounted, onUnmounted, watch, type Ref } from 'vue'
import { ramp } from '@/utils/animation'
import type { createStrata } from '@/utils/strata'

export function useMountainTransition(
  section: Ref<HTMLElement | null>,
  active: Ref<number | undefined>,
  tilt: Ref<number>,
  approach: Ref<number>,
) {
  let model: ReturnType<typeof createStrata> | undefined
  let cleanup: (() => void) | undefined
  let frame = 0
  let render = () => {}
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        render()
      })
  }
  function pick(event: PointerEvent) {
    if (!model) return
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
    active.value = model.pick(
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
    )
  }
  watch([active, tilt, approach], schedule)
  onMounted(() => {
    const skills = section.value
    const root = skills?.closest('main')
    const stage = root?.querySelector<HTMLElement>('.expedition')
    const trail = stage?.querySelector<HTMLElement>('.terrain')
    const mountain = skills?.querySelector<HTMLElement>('.mountain')
    const canvas = mountain?.querySelector('canvas')
    if (!root || !skills || !stage || !trail || !mountain || !canvas) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const mobile = matchMedia('(width < 900px)')
    let visible = false,
      loading = false,
      failed = false,
      disposed = false
    let height = 0,
      width = 0
    let lastProgress = -1
    const resize = new ResizeObserver(() => {
      const start = trail.getBoundingClientRect()
      const end = mountain.getBoundingClientRect()
      if (!start.width || !end.width) return
      const base = stage.getBoundingClientRect()
      const x = end.left - start.left
      const y = base.bottom - start.top + end.top - skills.getBoundingClientRect().top
      height = base.height
      const centerWidth = Math.min(innerWidth * 0.98, height * 1.22, 1180)
      width = Math.max(start.width, end.width, centerWidth)
      root.style.setProperty('--crossing-x', x + 'px')
      root.style.setProperty('--crossing-y', y + 'px')
      root.style.setProperty('--crossing-scale', String(end.width / start.width))
      root.style.setProperty('--center-x', (innerWidth - centerWidth) / 2 - start.left + 'px')
      root.style.setProperty('--center-y', base.bottom - start.top - centerWidth * 0.375 + 'px')
      root.style.setProperty('--center-scale', String(centerWidth / start.width))
      root.classList.add('crossing')
      model?.resize(width)
      schedule()
    })
    for (const element of [stage, trail, skills, mountain]) resize.observe(element)

    function fallback() {
      failed = true
      root?.classList.remove('beneath')
      model?.dispose()
      model = undefined
    }
    const load = async () => {
      if (
        loading ||
        model ||
        failed ||
        motion.matches ||
        !CSS.supports('animation-timeline: view()') ||
        !CSS.supports('timeline-scope: --crossing')
      )
        return
      loading = true
      try {
        const { createStrata } = await import('@/utils/strata')
        if (disposed || motion.matches) return
        const gl = canvas.getContext('webgl2', {
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        })
        if (!gl) return fallback()
        model = createStrata(canvas, gl)
        model.resize(width)
        model.draw(0, undefined, 0)
        schedule()
      } catch {
        fallback()
      } finally {
        loading = false
      }
    }
    render = () => {
      if (motion.matches) {
        root.classList.remove('beneath')
        return
      }
      if (!visible || !height) return
      if (!model) {
        void load()
        return
      }
      const top = skills.getBoundingClientRect().top
      const p = ramp(1 - top / height, 0, 1)
      if (top > height * 1.1) {
        root.classList.remove('beneath')
        return
      }
      if (approach.value > 0.62) return
      if (mobile.matches && p !== lastProgress)
        active.value = p < 0.72 || p === 1 ? undefined : Math.floor(ramp(p, 0.72, 1) * 4)
      lastProgress = p
      const moving = model.draw(
        p,
        p > 0.75 && !approach.value ? active.value : undefined,
        tilt.value * 0.038,
        approach.value,
      )
      root.style.setProperty('--journey', String(p))
      root.style.setProperty('--pick', p > 0.94 ? 'auto' : 'none')
      root.classList.add('beneath')
      if (moving) schedule()
    }
    const nearby = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting
        if (visible) {
          window.addEventListener('scroll', schedule, { passive: true })
          void load()
          schedule()
        } else {
          window.removeEventListener('scroll', schedule)
          if (entry && entry.boundingClientRect.top > 0) root.classList.remove('beneath')
        }
      },
      { rootMargin: '1400px 0px' },
    )
    nearby.observe(skills)
    motion.addEventListener('change', schedule)
    canvas.addEventListener('webglcontextlost', fallback)
    cleanup = () => {
      disposed = true
      resize.disconnect()
      nearby.disconnect()
      window.removeEventListener('scroll', schedule)
      motion.removeEventListener('change', schedule)
      canvas.removeEventListener('webglcontextlost', fallback)
      cancelAnimationFrame(frame)
      model?.dispose()
    }
  })
  onUnmounted(() => cleanup?.())
  return { pick }
}
