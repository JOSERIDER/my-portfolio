import { ref, onMounted, onUnmounted, type Ref } from 'vue'
import { ramp } from '@/utils/animation'

// Keep the sunset behind the fog until the footer reaches its natural position.
export function useExpedition(container: Ref<HTMLElement | null>) {
  const approach = ref(0)
  let dispose: (() => void) | undefined
  onMounted(() => {
    const root = container.value
    const contact = document.getElementById('contacto')
    const viewport = root?.querySelector<HTMLElement>('.expedition')
    const mountain = root?.querySelector<HTMLElement>('.mountain')
    if (!root || !contact || !viewport || !mountain) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const schedule = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (motion.matches) {
          root.classList.remove('expedition-active')
          for (const key of ['--letter', '--pin', '--mist', '--arrival', '--sunset', '--hit'])
            contact.style.removeProperty(key)
          approach.value = 0
          return
        }
        const { top } = contact.getBoundingClientRect()
        const height = viewport.clientHeight
        if (!height) return
        const enter = ramp(1 - top / height, 0, 1)
        // Reset the hidden canvas before it can extend the document beyond the footer.
        const fly = enter > 0.6 ? 0 : ramp(enter, 0, 0.35)
        const ease = fly * fly * (3 - 2 * fly)
        const box = mountain.getBoundingClientRect()
        if (!box.width || !box.height) return
        const scale = Math.max(innerWidth / box.width, height / box.height)
        const x = innerWidth / 2 - box.left - box.width / 2
        const y = height / 2 - box.top - box.height / 2
        root.classList.add('expedition-active')
        const zoom = 1 + (scale - 1) * ease
        mountain.style.setProperty('--fly-x', x * ease - (box.width * (zoom - 1)) / 2 + 'px')
        mountain.style.setProperty('--fly-y', y * ease - (box.height * (zoom - 1)) / 2 + 'px')
        mountain.style.setProperty('--fly-scale', String(zoom))
        root.style.setProperty('--labels', String(1 - ramp(enter, 0, 0.16)))
        root.style.setProperty('--land', String(1 - ramp(enter, 0.49, 0.59)))
        contact.style.setProperty('--pin', -Math.min(height, Math.max(0, top)) + 'px')
        contact.style.setProperty('--arrival', String(enter))
        contact.style.setProperty(
          '--mist',
          String(ramp(enter, 0.31, 0.565) * (1 - ramp(enter, 0.57, 0.82))),
        )
        contact.style.setProperty('--sunset', String(ramp(enter, 0.49, 0.56)))
        contact.style.setProperty('--letter', String(ramp(enter, 0.75, 0.98)))
        contact.style.setProperty('--hit', enter > 0.85 ? 'auto' : 'none')
        approach.value = enter
      })
    }
    const size = new ResizeObserver(schedule)
    for (const element of [contact, mountain, viewport]) size.observe(element)
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) window.addEventListener('scroll', schedule, { passive: true })
        else window.removeEventListener('scroll', schedule)
        schedule()
      },
      { rootMargin: '150px' },
    )
    nearby.observe(contact)
    motion.addEventListener('change', schedule)
    dispose = () => {
      size.disconnect()
      nearby.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      motion.removeEventListener('change', schedule)
    }
  })
  onUnmounted(() => dispose?.())
  return approach
}
