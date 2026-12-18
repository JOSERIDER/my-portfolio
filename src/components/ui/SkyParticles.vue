<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from 'vue'

const sky = useTemplateRef('sky')
const skyHeight = 0.46
const particles = Array.from({ length: 48 }, (_, index) => {
  const i = index + 1
  return {
    x: (i * 0.7317) % 1,
    y: (i * i * 0.01713) % skyHeight,
    light: 0.4 + (i % 7) * 0.09,
  }
})

let frame = 0
const active = new Set<HTMLElement>()

function reset() {
  cancelAnimationFrame(frame)
  frame = 0
  for (const star of active) star.style.removeProperty('--force')
  active.clear()
}

// The scene sits behind links and other overlays that receive pointer events.
function move(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    frame = 0
    const layer = sky.value
    if (!layer) return
    const bounds = layer.getBoundingClientRect()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    const radius = 110
    if (y < 0 || y > bounds.height * skyHeight + radius) return reset()

    particles.forEach((particle, index) => {
      const star = layer.children[index] as HTMLElement
      const dx = particle.x * bounds.width - x
      const dy = particle.y * bounds.height - y
      const distance = Math.hypot(dx, dy)
      if (distance >= radius) {
        if (active.delete(star)) star.style.removeProperty('--force')
        return
      }
      active.add(star)
      const force = (1 - distance / radius) ** 2
      const offset = 24 / Math.max(distance, 8)
      star.style.setProperty('--dx', dx * offset + 'px')
      star.style.setProperty('--dy', dy * offset + 'px')
      star.style.setProperty('--force', String(force))
    })
  })
}

onMounted(() => {
  window.addEventListener('pointermove', move)
  window.addEventListener('scroll', reset)
  window.addEventListener('blur', reset)
  document.documentElement.addEventListener('pointerleave', reset)
})

onUnmounted(() => {
  reset()
  window.removeEventListener('pointermove', move)
  window.removeEventListener('scroll', reset)
  window.removeEventListener('blur', reset)
  document.documentElement.removeEventListener('pointerleave', reset)
})
</script>

<template>
  <div ref="sky" class="absolute inset-0 pointer-events-none" aria-hidden="true">
    <i
      v-for="{ x, y, light } in particles"
      :key="x"
      :style="{ left: x * 100 + '%', top: y * 100 + '%', '--light': light }"
    ></i>
  </div>
</template>

<style scoped>
i {
  --force: 0;
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: white;
  opacity: calc(var(--light) + var(--force));
  box-shadow:
    0 0 4px 1px #d5ecff99,
    0 0 10px 2px #a4d8ff55;
  transition:
    opacity 0.45s,
    transform 0.32s ease-out;
}

@media (prefers-reduced-motion: no-preference) {
  i {
    transform: translate(
        calc(-50% + var(--dx, 0px) * var(--force)),
        calc(-50% + var(--dy, 0px) * var(--force))
      )
      scale(calc(0.55 + var(--light) * 0.6 + var(--force) * 1.2));
  }
}

@media (width < 800px) {
  i:nth-child(n + 23) {
    display: none;
  }
}
</style>
