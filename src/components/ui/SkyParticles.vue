<script setup lang="ts">
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
const props = defineProps<{ scene: 'home' | 'dawn' | 'skills' | 'contact' }>()
// Figma tile origins in the desktop frame, followed by the exported star pattern.
const tiles = {
  home: [
    [1215, 304, 14],
    [950, 295, 13],
    [1230, 219, 12],
    [790, 191, 14],
    [600, 210, 13],
    [1220, 90, 13],
    [1010, 76, 14],
    [801, 79, 12],
    [585, 120, 14],
    [342, 90, 13],
    [40, 78, 12],
    [717, 9, 13],
    [490, 25, 12],
    [270, 16, 14],
  ],
  skills: [
    [1230, 940.58, 15],
    [1110, 920.57, 16],
    [898, 922.41, 17],
    [685, 914.59, 15],
    [455, 909.99, 17],
    [245, 920.11, 16],
    [24, 913.44, 15],
    [558, 886.3, 17],
    [570, 856.4, 16],
    [1212, 830.64, 17],
    [981, 829.95, 15],
    [775, 829.72, 16],
    [542, 833.63, 15],
    [298, 829.26, 17],
    [56, 830.64, 16],
  ],
  contact: [
    [1230, 546, 18],
    [1110, 459, 19],
    [898, 467, 20],
    [685, 433, 18],
    [455, 413, 20],
    [245, 457, 19],
    [24, 428, 18],
    [558, 310, 20],
    [570, 180, 19],
    [1212, 68, 20],
    [981, 65, 18],
    [775, 64, 19],
    [542, 81, 18],
    [298, 62, 20],
    [56, 68, 19],
  ],
} as const
// The sky above the first ridge stays the same from dusk to dawn.
const patterns = { ...tiles, dawn: tiles.home }
const assets = import.meta.glob<string>('@/assets/contours/starlight*.svg', {
  eager: true,
  import: 'default',
})
const field = patterns[props.scene].map(([x, y, id]) => ({
  left: (x / 1440) * 100 + '%',
  top: (y / (props.scene === 'skills' ? 950 : 900)) * 100 + '%',
  src: assets['/src/assets/contours/starlight' + id + '.svg'],
}))
const sky = useTemplateRef('sky')
const pulse = ref(-1)

function enableRepulsion(field: HTMLElement, reducedMotion: MediaQueryList) {
  const panel = field.parentElement
  if (!panel) return
  const particles = Array.from(field.querySelectorAll('i'))
  const radius = 145
  let frame = 0

  function reset() {
    cancelAnimationFrame(frame)
    for (const star of particles) star.style.translate = ''
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      const bounds = field.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top
      // Measure from resting positions so displaced stars never chase the cursor.
      const offsets = particles.map((star) => {
        const cell = star.parentElement!
        const dx = cell.offsetLeft + star.offsetLeft + star.offsetWidth / 2 - x
        const dy = cell.offsetTop + star.offsetTop + star.offsetHeight / 2 - y
        const distance = Math.hypot(dx, dy)
        if (distance >= radius) return ''
        const shift = 58 * (1 - distance / radius) ** 2
        const angle = Math.atan2(dy, dx)
        return `${Math.cos(angle) * shift}px ${Math.sin(angle) * shift}px`
      })
      particles.forEach((star, index) => {
        star.style.translate = offsets[index] ?? ''
      })
    })
  }

  panel.addEventListener('pointermove', move)
  panel.addEventListener('pointerleave', reset)
  reducedMotion.addEventListener('change', reset)
  return () => {
    reset()
    panel.removeEventListener('pointermove', move)
    panel.removeEventListener('pointerleave', reset)
    reducedMotion.removeEventListener('change', reset)
  }
}

const shootingStar = ref<{ left: string; top: string; rotate: string }>()
let starTimer: number
let disableRepulsion: (() => void) | undefined

onMounted(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (props.scene === 'skills' || props.scene === 'dawn') return
  if (props.scene === 'home' && sky.value)
    disableRepulsion = enableRepulsion(sky.value, reducedMotion)
  starTimer = window.setInterval(() => {
    if (document.hidden || reducedMotion.matches) return
    const rightward = Math.random() < 0.5
    const angle = 12 + Math.random() * 28
    shootingStar.value = {
      left: (rightward ? 8 : 42) + Math.random() * 50 + '%',
      top: 5 + Math.random() * 12 + '%',
      rotate: (rightward ? angle : 180 - angle) + 'deg',
    }
  }, 5_000)
})
onUnmounted(() => {
  window.clearInterval(starTimer)
  disableRepulsion?.()
})
</script>
<template>
  <div ref="sky" class="stars" :class="{ repel: scene === 'home' }" aria-hidden="true">
    <span
      v-for="(tile, i) in field"
      :key="i"
      :style="{ left: tile.left, top: tile.top }"
      :class="{ pulse: pulse === i }"
      @click="pulse = i"
      @animationend="pulse = -1"
    >
      <i :style="{ backgroundImage: 'url(' + tile.src + ')' }"></i>
    </span>
  </div>
  <div
    v-if="shootingStar"
    class="shooting-star"
    aria-hidden="true"
    :style="shootingStar"
    @animationend="shootingStar = undefined"
    @animationcancel="shootingStar = undefined"
  ></div>
</template>
<style scoped>
.stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.65;
}
.shooting-star {
  position: absolute;
  pointer-events: none;
  width: 14vmin;
  height: 2px;
  border-radius: 100%;
  background: linear-gradient(to right, transparent, var(--color-icy-aqua) 85%, white);
  filter: drop-shadow(0 0 4px var(--color-icy-aqua));
  transform-origin: left center;
  opacity: 0;
  animation: shoot 950ms ease-in forwards;
}
@keyframes shoot {
  from {
    transform: translateX(-100%) scaleX(0.1);
  }
  25% {
    opacity: 1;
  }
  to {
    transform: translateX(23vmin);
    opacity: 0;
  }
}
span {
  position: absolute;
  width: 13.889%;
  height: 8.89%;
  pointer-events: auto;
}
i {
  display: block;
  width: 100%;
  height: 100%;
  background-size: 100% 100%;
  background-repeat: no-repeat;
  transition:
    translate 0.46s var(--ease-out),
    scale 0.46s var(--ease-out);
}
@media (hover: hover) {
  .stars:not(.repel) span:hover i {
    scale: 1.12;
    filter: brightness(1.7);
  }
}
.pulse i {
  animation: glow 1s ease-out;
}
@keyframes glow {
  50% {
    scale: 1.12;
    filter: brightness(2);
  }
}
@media (width<900px) {
  span {
    width: 24%;
  }
}
</style>
