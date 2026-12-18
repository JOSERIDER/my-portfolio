<script setup lang="ts">
import { contours, terrainColor } from '@/utils/terrain'
import { experience } from '@/data/portfolio'

defineProps<{ active: number; progress: number }>()
defineEmits<{ select: [index: number] }>()

const paths = contours.map((ring) => 'M' + ring.map(({ x, y }) => x + ',' + y).join(' ') + 'Z')
const steps = [
  [500, 182],
  [345, 245],
  [515, 310],
  [298, 383],
  [191, 424],
] as const
const startYears = experience.map(({ period }) => period.match(/\d{4}/)?.[0])
const trailhead = experience[steps.length]
const segments = [
  'M500 182 C495 225 345 185 345 245',
  'M345 245 C345 304 515 248 515 310',
  'M515 310 C515 372 325 318 298 383',
  'M298 383 C271 448 211 372 191 424',
  'M191 424 C180 467 256 480 236 520 S173 548 142 574',
]
// A single subpath lets the pulse run continuously across the milestones.
const trail = segments
  .map((segment, i) => (i ? segment.slice(segment.indexOf('C')) : segment))
  .join(' ')
const summit = 'M500 182 C502 144 421 169 435 122 Q444 90 483 69'
</script>

<template>
  <div class="map" role="group" aria-label="Career trail">
    <svg viewBox="0 0 800 600" class="size-full" aria-hidden="true">
      <defs>
        <linearGradient id="sunrise" x2="0" y2="1">
          <stop stop-color="#ff8577" />
          <stop offset="1" stop-color="#ffe7bc" />
        </linearGradient>
        <linearGradient id="mist" x2="0" y2="1">
          <stop stop-color="#fff" />
          <stop offset=".6" stop-color="#effbf9" stop-opacity=".95" />
          <stop offset="1" stop-color="#c5e1e3" stop-opacity=".42" />
        </linearGradient>
        <pattern id="survey" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M17 20h6m-3 -3v6" stroke="#78aca7" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="url(#survey)" opacity=".48" />
      <circle class="sun" cx="570" cy="169" r="127" fill="url(#sunrise)" />
      <g stroke="var(--color-surface)" stroke-width="3">
        <path v-for="i in 12" :key="i" :d="`M430 ${154 + i * 10}h280`" />
      </g>
      <g v-once class="relief" stroke-linejoin="round">
        <path
          v-for="(d, i) in paths"
          :key="i"
          :d="d"
          :fill="terrainColor(i)"
          :stroke="i < 29 ? '#b8f2e66b' : '#224e5777'"
          :stroke-width="i % 5 ? 1 : 1.8"
        />
      </g>
      <g class="route" fill="none" stroke-linecap="round">
        <path
          d="M500 182 C516 222 597 190 597 240 S515 268 515 310 M345 245 C345 289 244 242 244 315 S298 337 298 383"
          stroke="#faf3dd"
          stroke-width="3"
          stroke-dasharray="6 7"
        />
        <g fill="#ffa69e" stroke="#24363d" stroke-width="3">
          <circle cx="597" cy="240" r="7" />
          <circle cx="244" cy="315" r="7" />
        </g>
        <path :d="trail" stroke="#fafff7" stroke-width="8" />
        <path :d="trail" stroke="#192e36" stroke-width="4" />
        <path
          :d="trail"
          stroke="#ff8577"
          stroke-width="5"
          pathLength="1"
          stroke-dasharray="1"
          style="stroke-dashoffset: var(--trace, 1); opacity: var(--thread, 0)"
        />
        <path
          v-for="(segment, i) in segments"
          :key="segment"
          :d="segment"
          stroke="#ed6957"
          stroke-width="5"
          pathLength="1"
          stroke-dasharray="1"
          :stroke-dashoffset="Math.min(1, Math.max(0, i + 1 - progress * segments.length))"
        />
      </g>
      <g
        fill="none"
        stroke="#23434a"
        stroke-dasharray="4 9"
        stroke-linecap="round"
        stroke-width="3.5"
      >
        <path :d="summit" />
        <path d="M500 182 C500 146 566 174 555 125 Q553 112 532 101" />
        <path d="M436 135 Q430 108 360 110" />
      </g>
      <g fill="url(#mist)" stroke="#fff" stroke-width="1.5">
        <path
          d="M251 84 Q277 73 313 71 Q333 46 367 54 C374 17 429 3 455 43 Q490 31 505 58 Q557 57 586 80 C510 98 342 91 251 84Z"
        />
        <path
          d="M414 113 Q437 101 483 100 Q508 74 542 85 C554 56 613 54 630 89 Q669 82 681 102 Q729 104 754 117 Q580 134 414 113Z"
        />
      </g>
      <path
        d="M321 65 Q393 58 454 64 M519 95 Q586 91 658 99"
        stroke="#fff"
        stroke-width="3"
        fill="none"
      />
      <circle
        class="signal"
        cx="142"
        cy="574"
        r="20"
        fill="none"
        stroke="#ffa69e"
        stroke-width="3"
      />
      <path
        class="spark"
        :d="trail"
        fill="none"
        stroke="#fff4cb"
        stroke-width="9"
        stroke-linecap="round"
        pathLength="1"
        stroke-dasharray=".065 2"
      />
      <path
        class="summit-spark"
        :d="summit"
        fill="none"
        stroke="#ffb490"
        stroke-width="7"
        stroke-linecap="round"
        pathLength="1"
        stroke-dasharray=".2 1.3"
      />
    </svg>
    <a
      class="future"
      href="#contacto"
      aria-label="next commit? Contact"
      aria-describedby="invitation"
    >
      <span id="invitation" class="invite">
        <strong>The next chapter is unwritten.</strong>
        Maybe we could build it together.
      </span>
      <span class="tag">next commit? ↗</span>
      <span class="beacon"></span>
    </a>
    <button
      v-for="([x, y], i) in steps"
      :key="i"
      type="button"
      class="print"
      :style="{ left: x / 8 + '%', top: y / 6 + '%' }"
      :aria-label="experience[i]?.company"
      :aria-pressed="active === i"
      @click="$emit('select', i)"
    >
      <span aria-hidden="true">
        <svg
          viewBox="0 0 24 30"
          fill="currentColor"
          :style="{ transform: 'rotate(' + (i % 2 ? -26 : 26) + 'deg)' }"
        >
          <path d="M6 17C2 12 3 2 10 1c6-1 10 5 9 11l-2 5H6Zm1 3h10v5c-1 5-10 5-10 0Z" />
          <path
            d="m5 7 6 3 8-3M5 12l6 3 8-3M7 24l5 2 5-2"
            stroke="var(--sole)"
            fill="none"
            stroke-width="1.6"
          />
        </svg>
      </span>
      <b class="year" aria-hidden="true">
        <span class="date">{{ startYears[i] }}</span>
      </b>
    </button>
    <button
      class="trailhead"
      type="button"
      :aria-label="trailhead && trailhead.company + ', tying my boots before the climb'"
      :aria-pressed="active === steps.length"
      @click="$emit('select', steps.length)"
    >
      <img src="../../assets/experience/trailhead.svg" alt="" width="160" height="134" />
      <b class="year" aria-hidden="true">
        <span>{{ startYears[steps.length] }}</span>
      </b>
    </button>
  </div>
</template>

<style scoped>
.map > svg > :is(rect, g, path),
.map > :is(button, a) {
  opacity: var(--markers, 1);
}
.map > svg > :is(.signal, .spark, .summit-spark) {
  opacity: 0;
  filter: drop-shadow(0 0 7px #ff8577);
}
.map > svg > .relief {
  opacity: var(--rock, 1);
}
.map > svg > .route {
  opacity: var(--route, 1);
}
.sun {
  opacity: var(--sun, 1);
  translate: 0 var(--rise, 0px);
}

.map {
  position: relative;
  aspect-ratio: 4/3;
  width: 100%;
  container-type: inline-size;
}
.print {
  position: absolute;
  translate: -50% -50%;
  width: max(44px, 6.4%);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: 100%;
}
.print > span {
  color: var(--color-ink);
  --sole: var(--color-paper);
  display: grid;
  place-items: center;
  border-radius: 50%;
  width: max(27px, 5cqw);
  aspect-ratio: 1;
  background: var(--sole);
  border: 2px solid;
  transition: scale 0.3s;
}
.print svg {
  width: 52%;
}
.print:hover > span,
.print[aria-pressed='true'] > span {
  --sole: var(--color-powder-blush);
  scale: 1.22;
  box-shadow: 0 0 0 5px #ffffff80;
}
.year {
  position: absolute;
  right: calc(50% + max(21px, 4.2cqw));
  background: var(--color-ink);
  color: var(--color-paper);
  font-size: clamp(10px, 1.8cqw, 15px);
  padding: 0 0.45em;
  border-radius: 4px;
  font-weight: 500;
}
.print:is(:nth-of-type(3), :nth-of-type(4)) .year {
  right: auto;
  left: calc(50% + max(21px, 4.2cqw));
}
.trailhead {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 21%;
  border-radius: 50%;
}
.trailhead img {
  width: 100%;
  transform-origin: 82% 92%;
  transition: transform 0.35s var(--ease-out);
  filter: drop-shadow(0 0 1px var(--color-paper));
}
.trailhead .year {
  right: auto;
  left: 100%;
  bottom: 0;
}
.trailhead:is(:hover, [aria-pressed='true']) img {
  transform: scale(1.13);
}
.trailhead:is(:hover, [aria-pressed='true']) .year {
  background: var(--color-powder-blush);
  color: var(--color-ink);
}
.future {
  position: absolute;
  right: 55%;
  top: 18.333%;
  translate: 50% -50%;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  z-index: 1;
  border-radius: 50%;
}
.tag {
  position: absolute;
  right: calc(50% + max(14px, 3cqw));
  white-space: nowrap;
  background: var(--color-ink);
  color: var(--color-paper);
  font-size: clamp(10px, 2cqw, 17px);
  padding: 0.28em 0.65em;
  border-radius: 2em;
}
.beacon {
  width: clamp(13px, 3cqw, 23px);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid;
  background: var(--color-powder-blush);
  animation: pulse 2.4s ease-out infinite;
}
@keyframes pulse {
  from {
    box-shadow: 0 0 0 0 #f47765a1;
  }
  75%,
  to {
    box-shadow: 0 0 0 1.65cqw #f4776500;
  }
}
.invite {
  position: absolute;
  bottom: 100%;
  right: 0;
  width: max-content;
  max-width: min(76cqw, 290px);
  font: clamp(12px, 2cqw, 15px)/1.45 var(--font-sans);
  padding: 0.85em 1em;
  background: var(--color-ink);
  color: var(--color-paper);
  border-radius: 14px;
  box-shadow: var(--shadow-floating);
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.2s;
}
.invite strong {
  display: block;
  color: var(--color-powder-blush);
}
.future:is(:hover, :focus-visible) .invite {
  visibility: visible;
  opacity: 1;
}
.future:is(:hover, :focus-visible) .tag {
  background: var(--color-powder-blush);
}
@container (width < 560px) {
  .invite {
    right: auto;
    left: 50%;
    translate: -45% 0;
  }
}
</style>
