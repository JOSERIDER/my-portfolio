<script setup lang="ts">
import { shallowRef, useTemplateRef, watch } from 'vue'
import { useSwell } from '@/composables/useSwell'
import { experience } from '@/data/portfolio'
import { getWave } from '@/data/waves'
import { drawFoam, drawOutline, readContours, readOutline, swellAt } from '@/utils/contour'

const props = defineProps<{
  /** Place in the journey, where whole numbers are milestones. */
  position: number
}>()

const selected = defineModel<number>({ required: true })
const layers = ['distantShelf', 'surface', 'fold', 'swell', 'current', 'shelf']
const pictures = import.meta.glob<string>('@/assets/contours/*20??.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
})
// All exported contours use matching cubic segments, so every number in a path
// can travel towards the same number in the next year's path.
const stops = experience.map((job, index) => {
  const { year, artwork, wave } = getWave(job.period)
  return {
    job,
    year,
    wave,
    x: 1240 - (index / Math.max(1, experience.length - 1)) * 1040,
    contours: layers.map((layer) => {
      const source = pictures['/src/assets/contours/' + layer + artwork + '.svg']!
      const { path, stops: colors } = readContours(source).contours[0]!
      return { colors, outline: readOutline(path) }
    }),
  }
})
const waterline = layers.map((layer, i) => ({
  layer,
  outline: stops[0]!.contours[i]!.outline,
  colors: stops[0]!.contours[i]!.colors,
  height: 5 + i * 1.5,
  offset: i * 0.45,
  // How far each layer stretches as the camera travels. The first one carries the years.
  sway: i ? (i % 2 ? 0.15 : 0.055) : 0,
}))

// The numbers behind the scene at a position between two milestones. The last
// two groups hold the top of each layer and the height of each year.
function shapeAt(place: number) {
  const from = Math.min(stops.length - 1, Math.max(0, Math.floor(place)))
  const to = Math.min(stops.length - 1, from + 1)
  const mix = place - from
  const read = ({ contours, wave }: (typeof stops)[number]) => [
    ...contours.map(({ outline }) => outline.values),
    wave.tops,
    stops.map(({ year }) => wave.markers[year] ?? 620),
  ]
  const next = read(stops[to]!)
  return read(stops[from]!).map((group, i) =>
    group.map((value, j) => value + (next[i]![j]! - value) * mix),
  )
}

let shown = shapeAt(selected.value)
function compose(phase: number, strength: number) {
  const tops = shown[layers.length]!
  const markers = shown[layers.length + 1]!
  return {
    contours: waterline.map(({ outline, height, offset }, i) => ({
      path: drawOutline(outline, shown[i]!, phase + offset, height * strength),
      top: tops[i] + '%',
    })),
    foam: [0, 1].map((i) => {
      const { outline, height, offset } = waterline[i]!
      const depth = 9 * Math.max(0.5, strength * 1.3 - 0.4)
      return {
        points: drawFoam(outline, shown[i]!, phase + offset, height * strength, depth),
        top: tops[i] + '%',
      }
    }),
    // Years float on the crest of the first layer.
    markers: stops.map(({ x }, i) => ({
      left: (x / 1440) * 100 + '%',
      top: ((markers[i]! + swellAt(x, phase, waterline[0]!.height * strength)) / 1010) * 100 + '%',
    })),
  }
}
const water = shallowRef(compose(0, 0))
const sea = useTemplateRef('sea')
const { refresh } = useSwell(sea, ({ phase, strength, elapsed }) => {
  const target = shapeAt(strength ? props.position : selected.value)
  // Ease the shape itself, so distant years morph without replaying those in between.
  const follow = 1 - Math.exp(-elapsed / 150)
  shown = shown.map((group, i) =>
    group.map((value, j) => value + (target[i]![j]! - value) * follow),
  )
  // The sea is roughest halfway through the journey.
  const rough = 1 + 0.6 * Math.sin((Math.PI * props.position) / Math.max(1, stops.length - 1))
  water.value = compose(phase, strength * rough)
})
watch(selected, refresh)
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
            :style="{ top: water.contours[index]!.top, '--sway': sway }"
            viewBox="0 0 1440 1010"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient :id="'wave-' + layer" x1="0" x2="0" y1="0" y2="1">
                <stop
                  v-for="stop in colors"
                  :key="stop.offset"
                  :offset="stop.offset"
                  :stop-color="stop.color"
                  :stop-opacity="stop.opacity"
                />
              </linearGradient>
            </defs>
            <path :d="water.contours[index]!.path" :fill="'url(#wave-' + layer + ')'" />
          </svg>
          <svg
            v-if="water.foam[index]"
            class="layer spume"
            :class="{ 'leading enter-scene': index === 0 }"
            :style="{ top: water.foam[index].top, '--sway': sway }"
            viewBox="0 0 1440 1010"
            preserveAspectRatio="none"
          >
            <polygon :points="water.foam[index].points" />
          </svg>
        </template>
        <div class="depth dive"></div>
        <div class="undertow dive"></div>
        <img class="layer reflection dive" src="@/assets/contours/reflectedLight0.svg" alt="" />
      </div>
    </div>

    <nav aria-label="Career milestones">
      <button
        v-for="({ job, year }, i) in stops"
        :key="job.company"
        type="button"
        :aria-label="job.company + ', ' + job.period"
        :aria-current="i === selected ? 'step' : undefined"
        :style="water.markers[i]"
        @click="selected = i"
      >
        <span class="label">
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
button {
  position: absolute;
  pointer-events: auto;
  translate: -50% -100%;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  height: 9.7%;
  width: 9%;
  font-size: clamp(16px, 1.46vw, 32px);
  letter-spacing: -0.04em;
}
.label {
  position: relative;
  transform-origin: top;
  transition: transform 160ms var(--ease-out);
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
    font-size: 14px;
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
