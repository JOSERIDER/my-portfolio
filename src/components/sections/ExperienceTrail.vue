<script setup lang="ts">
import { computed, ref, shallowRef, useTemplateRef, watch } from 'vue'
import ContourGradient from '@/components/ui/ContourGradient.vue'
import { useResizeObserver } from '@/composables/useResizeObserver'
import { useSwell } from '@/composables/useSwell'
import { experience } from '@/data/portfolio'
import { getWave } from '@/data/waves'
import { crestAt, drawFoam, drawOutline, readContours, readOutline, swellAt } from '@/utils/contour'
import { clamp, lerp } from '@/utils/math'

/** The numbers behind the scene: those of the path of each layer, and the top of each layer. */
interface Shape {
  outlines: number[][]
  tops: number[]
}

const props = defineProps<{
  /** Place in the journey, where whole numbers are milestones. */
  position: number
}>()

const selected = defineModel<number>({ required: true })
const artboard = { width: 1440, height: 1010 }
const layers = ['distantShelf', 'surface', 'fold', 'swell', 'current', 'shelf']
const pictures = import.meta.glob<string>('@/assets/contours/*20??.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const lastStop = experience.length - 1
const stops = experience.map((job, index) => {
  const { year, artwork, tops } = getWave(job.period)
  const contours = layers.map((layer) => {
    const source = pictures[`/src/assets/contours/${layer}${artwork}.svg`]!
    const { path, stops: colors } = readContours(source).contours[0]!
    return { colors, outline: readOutline(path) }
  })
  const shape: Shape = { outlines: contours.map(({ outline }) => outline.values), tops }
  return { job, year, contours, shape, x: 1240 - (index / Math.max(1, lastStop)) * 1040 }
})
const waterline = layers.map((layer, i) => ({
  layer,
  ...stops[0]!.contours[i]!,
  height: 5 + i * 1.5,
  offset: i * 0.45,
  // How far each layer stretches as the camera travels. The first one carries the years.
  sway: i ? (i % 2 ? 0.15 : 0.055) : 0,
}))

// All exported contours use matching cubic segments, so every number in a path
// can travel towards the same number in the next year's path.
const blendNumbers = (from: number[], to: number[], amount: number) =>
  from.map((value, i) => lerp(value, to[i]!, amount))
const blend = (from: Shape, to: Shape, amount: number): Shape => ({
  outlines: from.outlines.map((values, i) => blendNumbers(values, to.outlines[i]!, amount)),
  tops: blendNumbers(from.tops, to.tops, amount),
})

/** Shape of the water at a place between two milestones. */
function shapeAt(place: number) {
  const from = clamp(Math.floor(place), 0, lastStop)
  const to = Math.min(lastStop, from + 1)
  return blend(stops[from]!.shape, stops[to]!.shape, place - from)
}

/** Everything that the template draws, for a shape and a moment of the swell. */
function compose({ outlines, tops }: Shape, phase: number, strength: number) {
  const foamDepth = 9 * Math.max(0.5, strength * 1.3 - 0.4)
  const first = waterline[0]!
  return {
    layers: waterline.map(({ outline, height, offset }, i) => {
      const wave = [outline, outlines[i]!, phase + offset, height * strength] as const
      return {
        top: tops[i] + '%',
        path: drawOutline(...wave),
        foam: i < 2 ? drawFoam(...wave, foamDepth) : undefined,
      }
    }),
    // Years float on the crest of the first layer.
    markers: stops.map(({ x }) => {
      const crest =
        crestAt(first.outline, outlines[0]!, x) + swellAt(x, phase, first.height * strength)
      return {
        left: (x / artboard.width) * 100 + '%',
        '--crest-level': tops[0]! + (crest / artboard.height) * 100,
      }
    }),
  }
}

let shown = shapeAt(selected.value)
const water = shallowRef(compose(shown, 0, 0))
const sea = useTemplateRef('sea')
const { refresh } = useSwell(sea, ({ phase, strength, elapsed }) => {
  // Ease the shape itself, so distant years morph without replaying those in between.
  const target = shapeAt(strength ? props.position : selected.value)
  shown = blend(shown, target, 1 - Math.exp(-elapsed / 150))
  // The sea is roughest halfway through the journey.
  const roughness = 1 + 0.6 * Math.sin((Math.PI * props.position) / Math.max(1, lastStop))
  water.value = compose(shown, phase, strength * roughness)
})
watch(selected, refresh)

// A long career on a narrow screen names one year out of every few. The dots always stay.
const milestones = useTemplateRef('milestones')
const labelInterval = ref(1)
const named = computed(() =>
  stops.map((_, i) => {
    const distance = Math.abs(i - selected.value)
    if (!distance) return true
    return i % labelInterval.value === 0 && distance >= labelInterval.value
  }),
)
function spaceLabels() {
  const button = milestones.value?.querySelector('button')
  if (!button || !sea.value || !lastStop) return
  const gap = (sea.value.offsetWidth * (stops[0]!.x - stops[1]!.x)) / artboard.width
  // The selected year is larger, so it needs more than the width of its text.
  const labelWidth = parseFloat(getComputedStyle(button).fontSize) * 2.86
  labelInterval.value = Math.ceil(labelWidth / gap)
}
useResizeObserver(() => [sea.value], spaceLabels)
</script>
<template>
  <div ref="sea" class="sea">
    <div class="measure" aria-hidden="true"></div>
    <div class="landscape water dive" aria-hidden="true">
      <div class="profile dive">
        <template v-for="({ layer, colors, sway }, index) in waterline" :key="layer">
          <svg
            class="layer contour"
            :class="{
              'distant enter-scene': index === 0,
              'foreground dive': index === layers.length - 1,
            }"
            :style="{ top: water.layers[index]!.top, '--sway': sway }"
            viewBox="0 0 1440 1010"
            preserveAspectRatio="none"
          >
            <defs>
              <ContourGradient :id="'wave-' + layer" x1="0" x2="0" y1="0" y2="1" :stops="colors" />
            </defs>
            <path :d="water.layers[index]!.path" :fill="'url(#wave-' + layer + ')'" />
          </svg>
          <svg
            v-if="water.layers[index]!.foam"
            class="layer spume"
            :class="{ 'leading enter-scene': index === 0 }"
            :style="{ top: water.layers[index]!.top, '--sway': sway }"
            viewBox="0 0 1440 1010"
            preserveAspectRatio="none"
          >
            <polygon :points="water.layers[index]!.foam" />
          </svg>
        </template>
        <div class="depth dive"></div>
        <div class="undertow dive"></div>
        <img class="layer reflection dive" src="@/assets/contours/reflectedLight0.svg" alt="" />
      </div>
    </div>

    <nav ref="milestones" aria-label="Career milestones">
      <button
        v-for="({ job, year }, i) in stops"
        :key="i"
        type="button"
        :aria-label="job.company + ', ' + job.period"
        :aria-current="i === selected ? 'step' : undefined"
        :style="water.markers[i]"
        @click="selected = i"
      >
        <span class="label" :class="{ unnamed: !named[i] }">
          <span class="year dive" aria-hidden="true"></span>
          {{ year }}
        </span>
      </button>
    </nav>
  </div>
</template>
<style scoped>
@reference "../../assets/main.css";

.sea {
  position: absolute;
  inset: 0;
  pointer-events: none;
  isolation: isolate;
}
.measure {
  position: absolute;
  top: var(--crest);
  height: var(--dive-distance);
  width: 100%;
  view-timeline: --dive block 20% 0;
}
.distant,
.leading {
  --from: 2;
  --motion: terrain;
  --curve: var(--slope);
}
.profile,
.depth {
  position: absolute;
  inset: 0;
}
.profile::after {
  @apply eased;
  --tone: var(--deep);
  --stop: 88.889%;
  content: '';
  position: absolute;
  inset: 91% 0 -100svh;
  /* Keep the fade inside the original panel and fill below the moving SVGs. */
  border-bottom: 100svh solid var(--deep);
  background: linear-gradient(var(--rise)) padding-box;
}
.depth {
  background: var(--deep);
  opacity: 0;
  --motion: illuminate;
  --curve: var(--smooth);
}
.reflection {
  top: calc(var(--crest) + 22svh);
  height: 110%;
  opacity: 0;
  --motion: dive-reflection;
  mix-blend-mode: screen;
  transform-origin: center top;
  --curve: var(--smooth);
}
.water {
  --motion: retain-water;
}
/* Use the last crest as the boundary of the light under the surface. */
.undertow {
  @apply eased;
  --tone: black;
  --start: 30%;
  --stop: 66%;
  position: absolute;
  inset: calc(var(--crest) + 2%) 0 auto;
  height: 105svh;
  z-index: 1;
  opacity: 0;
  mask:
    url('@/assets/contours/surface2018.svg') center top / 100% 68% no-repeat,
    linear-gradient(var(--fall));
  mask-composite: intersect;
  background:
    radial-gradient(ellipse 52% 43% at 18% 0%, #d2f9e9aa, transparent),
    linear-gradient(
      110deg,
      transparent 6%,
      #92dfd331 15%,
      transparent 20%,
      #8eddd519 25%,
      transparent 34%
    ),
    radial-gradient(ellipse 70% 48% at 40% 3%, #148e9a80, transparent);
  transform-origin: 14% top;
  --motion: submerge;
  --curve: var(--smooth);
}
.undertow::before {
  content: '';
  position: absolute;
  inset: 0;
  background: url('@/assets/contours/reflectedLight0.svg') center top / 100% 160% no-repeat;
}
.profile {
  --motion: cross-surface;
  --curve: var(--smooth);
}
.foreground {
  transform-origin: 14% top;
  --motion: lift-water;
  --curve: var(--smooth);
}
@media (prefers-reduced-motion: reduce) {
  .undertow {
    display: none;
  }
}
.contour,
.spume {
  height: 100%;
}
.spume {
  overflow: visible;
  fill: #fbfefb;
  opacity: 0.8;
}
@media (prefers-reduced-motion: no-preference) {
  .contour:not(.distant),
  .spume {
    transform-origin: top;
    scale: 1 calc(1 + var(--sway) * sin(var(--journey, 0) * 6turn));
  }
}
/* The markers ride the crest on every frame, so they move without a new layout. */
nav {
  position: absolute;
  inset: 0;
  container-type: size;
}
button {
  position: absolute;
  top: 0;
  pointer-events: auto;
  translate: -50% calc(var(--crest-level) * 1cqh - 100%);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  height: 9.7%;
  width: 9%;
  font-size: clamp(1rem, 1.46vw, 2rem);
  letter-spacing: -0.04em;
}
.label {
  position: relative;
  transform-origin: top;
  transition:
    transform 160ms var(--ease-out),
    opacity 160ms;
}
.unnamed {
  opacity: 0;
}
.year {
  position: absolute;
  z-index: -1;
  top: 0;
  left: 50%;
  translate: -50% 0;
  height: 1.55em;
  width: 3em;
  border-radius: 999px;
  background: var(--foam);
  opacity: 0;
  --motion: year-contrast;
  --curve: var(--smooth);
}
button::before,
button::after {
  content: '';
  position: absolute;
  bottom: 0;
  background: var(--deep);
}
button::before {
  width: 1px;
  top: 47%;
  opacity: 0.6;
}
button::after {
  width: 9px;
  height: 9px;
  translate: 0 50%;
  border: 1px solid var(--deep);
  border-radius: 50%;
}
button[aria-current] {
  font-weight: 500;
  .label {
    transform: scale(1.4);
  }
  &::after {
    width: 17px;
    height: 17px;
    background: var(--sunset);
  }
}
@media (hover: hover) and (pointer: fine) {
  button:hover {
    font-weight: 500;
    .label {
      transform: scale(1.4);
    }
    &::after {
      width: 17px;
      height: 17px;
      background: var(--sunset);
    }
  }
}
@media (width<900px) {
  .sea {
    top: auto;
    height: clamp(460px, 68svh, 720px);
  }
  button {
    width: 14%;
    font-size: 0.875rem;
    height: 13%;
  }
}
@media (width<900px) and (prefers-reduced-motion: no-preference) {
  .sea {
    height: clamp(360px, 64svh, 740px);
  }
}
</style>
<style>
@keyframes year-contrast {
  0%,
  15% {
    opacity: 0;
  }
  45%,
  100% {
    opacity: 0.94;
  }
}
@keyframes submerge {
  0%,
  12% {
    opacity: 0;
    transform: scale(0.99, 1.3);
  }
  60% {
    opacity: 1;
    transform: scale(1.45, 1.06);
  }
  100% {
    opacity: 0.72;
    transform: scale(2.2, 0.92);
  }
}
@keyframes retain-water {
  from {
    translate: 0 0;
  }
  to {
    translate: 0 var(--dive-distance);
  }
}
@keyframes cross-surface {
  0%,
  25% {
    translate: 0 0;
  }
  50% {
    translate: 0 -22svh;
  }
  75% {
    translate: 0 -28svh;
  }
  to {
    translate: 0 -32svh;
  }
}
@keyframes lift-water {
  from {
    translate: 0 0;
  }
  25% {
    translate: 0 -7svh;
    transform: scale(1.25, 1.12);
  }
  50% {
    translate: 0 -16svh;
    transform: scale(1.7, 1.25);
  }
  75%,
  to {
    translate: 0 -20svh;
    transform: scale(2.15, 1.4);
  }
}
@keyframes dive-reflection {
  0%,
  25% {
    opacity: 0;
    transform: translateY(12svh) scaleX(1.5);
  }
  75% {
    opacity: 1;
    transform: translateY(-6svh) scaleX(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-12svh) scaleX(1.35);
  }
}
</style>
