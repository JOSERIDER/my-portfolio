<script setup lang="ts">
import { onMounted, onUnmounted, ref, useId, useTemplateRef } from 'vue'
import { ramp, smooth } from '@/utils/animation'
import { ridges } from '@/data/ridges'

defineProps<{ mobile: boolean; reveal: number; zoom: number }>()
const id = useId()
const panel = useTemplateRef('panel')
const phrase = useTemplateRef('phrase')
const fullScale = ref(1)

// Measure the unscaled lines only on resize, including changes to the font and line breaks.
const observer = new ResizeObserver(() => {
  const box = panel.value
  const text = phrase.value
  if (!box || !text?.offsetHeight || !text.offsetWidth) return
  fullScale.value =
    1.8 * Math.max(box.clientHeight / text.offsetHeight, box.clientWidth / text.offsetWidth)
})
onMounted(() => {
  if (panel.value) observer.observe(panel.value)
  if (phrase.value) observer.observe(phrase.value)
})
onUnmounted(() => observer.disconnect())
</script>
<template>
  <section
    ref="panel"
    class="panel approach"
    aria-label="Approach"
    :style="{
      visibility: !reveal || zoom === 1 ? 'hidden' : 'visible',
      clipPath: reveal === 1 ? 'none' : 'url(#' + id + ')',
    }"
  >
    <svg width="0" height="0" class="absolute" aria-hidden="true">
      <defs>
        <clipPath :id="id" clipPathUnits="objectBoundingBox">
          <path
            :d="ridges[5]"
            :transform="`translate(0 ${1 - 1.45 * reveal}) scale(.001 .00064)`"
          />
          <rect x="0" :y="1.63 - 1.45 * reveal" width="1" height="1" />
        </clipPath>
      </defs>
    </svg>
    <h2
      ref="phrase"
      class="signature"
      :style="{
        opacity: 1 - smooth(ramp(zoom, 0.76, 1)),
        transform: `scale(${(0.8 + 0.2 * reveal) * fullScale ** smooth(zoom)})`,
      }"
    >
      {{
        mobile
          ? 'I BUILD FAST,\nACCESSIBLE\nINTERFACES THAT\nFEEL NATURAL\nON ANY SCREEN.'
          : 'I BUILD FAST, ACCESSIBLE INTERFACES\nTHAT FEEL NATURAL ON ANY SCREEN.'
      }}
    </h2>
    <a class="sr-only focus:not-sr-only focus:absolute focus:bottom-8" href="#sobre-mi">
      About me ↓
    </a>
  </section>
</template>
<style scoped>
.approach {
  display: grid;
  place-items: center;
  background: var(--color-surface);
}
.approach h2 {
  position: relative;
  text-align: center;
  white-space: pre;
  font-size: 4vw;
  line-height: 1.08;
  letter-spacing: -0.0775em;
}
@media (width<900px) {
  .approach h2 {
    font-size: min(8.20513vw, 6svh);
    letter-spacing: -0.06em;
  }
}
</style>
