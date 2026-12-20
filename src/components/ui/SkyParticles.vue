<script setup lang="ts">
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
const props = defineProps<{ repel?: boolean }>()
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
  if (props.repel && sky.value) disableRepulsion = enableRepulsion(sky.value, reducedMotion)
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
  <div ref="sky" class="stars" :class="{ repel }" aria-hidden="true">
    <span
      v-for="i in 16"
      :key="i"
      :class="{ pulse: pulse === i }"
      @click="pulse = i"
      @animationend="pulse = -1"
    >
      <i
        v-for="j in 5"
        :key="j"
        :style="{
          left: ((i * 37 + j * 29) % 96) + '%',
          top: ((i * i * 13 + j * j * 17) % 90) + '%',
          width: 1.5 + ((i * j) % 6) * 0.44 + 'px',
          opacity: 0.38 + ((i + j) % 5) * 0.12,
        }"
      ></i>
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
  inset: 0 0 auto;
  height: 40%;
  display: grid;
  grid-template-columns: repeat(8, 1fr);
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
  position: relative;
  display: block;
}
i {
  position: absolute;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--color-paper);
  transition: 0.46s var(--ease-out);
}
i:nth-child(odd) {
  --glow: var(--color-powder-blush);
}
@media (hover: hover) {
  .stars:not(.repel) span:hover i {
    transform: translateY(-5px) scale(1.8);
    background: var(--glow, var(--color-icy-aqua));
    box-shadow: 0 0 9px var(--color-icy-aqua);
  }
}
.pulse i {
  animation: glow 1.05s ease-in-out;
}
@keyframes glow {
  50% {
    transform: translateY(-6px) scale(2);
    background: var(--glow, var(--color-icy-aqua));
    box-shadow: 0 0 10px var(--color-icy-aqua);
  }
}
@media (width<900px) {
  .stars {
    height: 9%;
    inset-inline: 22px;
    top: 7%;
    grid-template-columns: 1fr 1fr;
  }
  .stars span:nth-child(n + 3) {
    display: none;
  }
}
</style>
