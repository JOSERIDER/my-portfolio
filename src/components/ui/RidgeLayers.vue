<script setup lang="ts">
import { useId } from 'vue'
import { readContours } from '@/utils/contour'

const props = defineProps<{
  /** Raw source of an SVG whose contours run from the horizon to the foreground. */
  source: string
}>()
const id = useId()
const { viewBox, contours } = readContours(props.source)
// Each ridge gets its own element and depth, so scenes can move them apart.
const ridges = contours.map((contour, i) => ({ ...contour, near: i / (contours.length - 1) }))
</script>
<template>
  <div class="ridges" aria-hidden="true">
    <template v-for="({ path, opacity, gradient, stops, near }, i) in ridges" :key="i">
      <svg class="ridge" :style="{ '--near': near }" :viewBox="viewBox" preserveAspectRatio="none">
        <defs>
          <linearGradient :id="id + i" v-bind="gradient">
            <stop
              v-for="stop in stops"
              :key="stop.offset"
              :offset="stop.offset"
              :stop-color="stop.color"
              :stop-opacity="stop.opacity"
            />
          </linearGradient>
          <!-- The light grazes each crest from the right and fades down the slope. -->
          <linearGradient v-if="i === 0" :id="id + 'sun'" x1="0.8" y1="0" x2="0.55" y2="0.62">
            <stop class="sunlight" />
            <stop offset="0.35" class="sunlight" stop-opacity="0.42" />
            <stop offset="1" class="sunlight" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path :d="path" :opacity="opacity" :fill="`url(#${id + i})`" />
        <path class="shade" :d="path" />
        <path class="sun" :d="path" :fill="`url(#${id}sun)`" />
      </svg>
      <div v-if="i % 2 === 0" class="mist" :style="{ '--near': near }"></div>
    </template>
  </div>
</template>
<style scoped>
@reference "../../assets/main.css";

/* Scenes set --lit, --shadow and --mist from 0 to 1, and a color for each one. */
.ridge {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.sunlight {
  stop-color: var(--sun, var(--sunset));
}
.sun {
  opacity: calc(var(--lit, 0) * (1 - var(--near) * 0.45));
}
.shade {
  fill: var(--shade, var(--deep));
  opacity: var(--shadow, 0);
}
/* Fog settles in the valleys between ridges and thins out near the camera. */
.mist {
  @apply eased;
  --tone: var(--mist-color, var(--foam));
  --start: 0%;
  --stop: 100%;
  position: absolute;
  inset: calc(20% + var(--near) * 26%) -22% auto;
  height: 44%;
  opacity: calc(var(--mist, 0) * (1 - var(--near) * 0.4));
  background:
    radial-gradient(ellipse 30% 40% at 20% 52%, var(--fall)),
    radial-gradient(ellipse 36% 30% at 52% 60%, var(--fall)),
    radial-gradient(ellipse 26% 44% at 82% 46%, var(--fall));
  animation: drift calc(34s + var(--near) * 22s) ease-in-out infinite alternate;
}
@keyframes drift {
  from {
    translate: -8% 0;
  }
  to {
    translate: 8% 4%;
  }
}
</style>
