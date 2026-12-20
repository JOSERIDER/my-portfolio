<script setup lang="ts">
import { experience } from '@/data/portfolio'
defineProps<{ active: number; mobile: boolean }>()
defineEmits<{ select: [index: number] }>()
const points = [
  [1170, 445, 100],
  [960, 477, 108],
  [760, 558, 116],
  [535, 647, 146],
  [312, 693, 144],
  [110, 734, 153],
] as const
const heights = [553, 570, 604, 659, 679, 707]
function marker(i: number, mobile: boolean) {
  const [x, y, length] = points[i]!
  return {
    left: (mobile ? (347 - i * 61) / 390 : x / 1440) * 100 + '%',
    top: (mobile ? heights[i]! / 844 : y / 900) * 100 + '%',
    height: (mobile ? 79 / 844 : length / 900) * 100 + '%',
  }
}
</script>
<template>
  <nav aria-label="Career milestones" class="absolute inset-0 pointer-events-none">
    <button
      v-for="(job, i) in experience"
      :key="job.company"
      type="button"
      :aria-label="job.company + ', ' + job.period"
      :aria-current="active === i ? 'step' : undefined"
      :style="marker(i, mobile)"
      @click="$emit('select', i)"
    >
      <span :class="{ signature: active === i }">{{ job.period.match(/\d{4}/)?.[0] }}</span>
    </button>
  </nav>
</template>
<style scoped>
button {
  position: absolute;
  pointer-events: auto;
  translate: -50% -100%;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  width: 10%;
  font-size: clamp(16px, 1.4vw, 25px);
  letter-spacing: -0.04em;
  transition: font-size 0.3s;
}
button::before,
button::after {
  content: '';
  position: absolute;
  bottom: 0;
  background: var(--color-paper);
}
button::before {
  width: 1px;
  top: 46%;
  opacity: 0.65;
}
button::after {
  width: 10px;
  height: 10px;
  translate: 0 50%;
  border-radius: 50%;
  border: 1px solid var(--color-surface);
}
button[aria-current],
button:hover {
  font-size: clamp(22px, 2.5vw, 37px);
}
button[aria-current]::after,
button:hover::after {
  width: 16px;
  height: 16px;
  background: var(--color-powder-blush);
}
@media (width<900px) {
  button {
    width: 15%;
    font-size: 15px;
  }
  button:hover,
  button[aria-current] {
    font-size: clamp(18px, 5.4vw, 22px);
  }
}
</style>
