<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { numberLabel } from '@/utils/formatting'

const technologies = ['HTML', 'CSS', 'JavaScript', 'Vue', 'TypeScript', 'Vite']
const integer = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const stats = [{ value: 5, label: 'Years in frontend development', format: integer.format }]
function brandTransform(index: number) {
  const angle = (index * 360) / technologies.length
  return `translate(-50%, -50%) rotateY(${angle}deg) translateZ(min(32vw, 330px))`
}

const list = ref<HTMLElement>()
const fraction = ref(0)
let frame = 0
const observer = new IntersectionObserver(([entry]) => {
  if (!entry?.isIntersecting) return
  observer.disconnect()
  const start = performance.now()
  function tick(now: number) {
    fraction.value = 1 - Math.max(0, 1 - (now - start) / 1400) ** 3
    if (fraction.value < 1) frame = requestAnimationFrame(tick)
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) fraction.value = 1
  else frame = requestAnimationFrame(tick)
})

onMounted(() => {
  if (list.value) observer.observe(list.value)
})

onUnmounted(() => {
  observer.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <section id="marcas" class="wrap pb-[12svh]">
    <div
      class="grid h-[36svh] desk:h-[50svh] desk:mb-[15svh] place-items-center [perspective:1100px]"
    >
      <div class="rotate-x-[-16deg] rotate-z-12 transform-3d">
        <div class="transform-3d brand-carousel">
          <span
            v-for="(tech, i) in technologies"
            :key="tech"
            class="absolute font-display font-medium text-[clamp(14px,3vw,40px)]"
            :style="{ transform: brandTransform(i) }"
          >
            {{ tech }}
          </span>
        </div>
      </div>
    </div>
    <h2 class="heading desk:ml-[43%] mb-6">Experience</h2>
    <div ref="list">
      <div
        v-for="(stat, i) in stats"
        :key="stat.label"
        class="grid grid-cols-[12%_30%_1fr] desk:grid-cols-[43%_22%_1fr] items-center border-t last:border-b border-ink/10 py-5"
      >
        <span class="caption opacity-50">{{ numberLabel(i) }}</span>
        <span class="heading text-[clamp(22px,2.6vw,48px)]">
          {{ stat.format(stat.value * fraction) }}
        </span>
        <p class="caption text-right opacity-55">{{ stat.label }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.brand-carousel {
  animation: orbit 28s linear infinite;
}
@keyframes orbit {
  to {
    transform: rotateY(360deg);
  }
}
</style>
