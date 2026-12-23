<script setup lang="ts">
import { useId, useTemplateRef } from 'vue'
import { useSwell } from '@/composables/useSwell'
import { drawFoam, drawOutline, readContours, readOutline } from '@/utils/contour'

const props = withDefaults(
  defineProps<{
    /** Raw source of an SVG with a single contour. */
    source: string
    /** Wave height at rest, in units of the exported artwork. */
    height?: number
    /** Offset in radians that separates this wave from its neighbours. */
    offset?: number
    /** Depth of the foam at rest, in units of the exported artwork. Scrolling thickens it. */
    foam?: number
  }>(),
  { height: 5, offset: 0, foam: 0 },
)
const id = useId()
const { viewBox, contours } = readContours(props.source)
const { path, opacity, gradient, stops } = contours[0]!
const outline = readOutline(path)
const wave = useTemplateRef('wave')
const shape = useTemplateRef('shape')
const crestFoam = useTemplateRef('crestFoam')
const lace = useTemplateRef('lace')

useSwell(wave, ({ phase, strength }) => {
  const at = phase + props.offset
  const height = props.height * strength
  shape.value?.setAttribute('d', drawOutline(outline, outline.values, at, height))
  if (!props.foam) return
  const depth = props.foam * Math.max(0.5, strength * 1.5 - 0.5)
  crestFoam.value?.setAttribute('points', drawFoam(outline, outline.values, at, height, depth))
  lace.value?.setAttribute(
    'points',
    drawFoam(outline, outline.values, at, height, depth * 0.5, props.foam * 2),
  )
})
</script>
<template>
  <svg ref="wave" :viewBox="viewBox" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient :id="id" v-bind="gradient">
        <stop
          v-for="stop in stops"
          :key="stop.offset"
          :offset="stop.offset"
          :stop-color="stop.color"
          :stop-opacity="stop.opacity"
        />
      </linearGradient>
    </defs>
    <path ref="shape" :d="path" :opacity="opacity" :fill="`url(#${id})`" />
    <template v-if="props.foam">
      <polygon ref="lace" class="spume lace" />
      <polygon ref="crestFoam" class="spume" />
    </template>
  </svg>
</template>
<style scoped>
svg {
  overflow: visible;
}
.spume {
  fill: var(--crest-foam, #f3fbf6);
  opacity: 0.85;
}
.lace {
  opacity: 0.4;
}
</style>
