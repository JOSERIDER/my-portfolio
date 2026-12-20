<script setup lang="ts">
import { computed, useId } from 'vue'
import { ridges } from '@/data/ridges'
import { ramp } from '@/utils/animation'

const props = withDefaults(
  defineProps<{
    mobile: boolean
    // 0 = career, 1 = skills, 2 = contact
    phase?: number
    crest?: number
    climb?: number
    active?: number
    hero?: boolean
    travel?: number
    fragment?: number
  }>(),
  { phase: 0, crest: 0, climb: 0, active: -1, hero: false, travel: 0, fragment: -1 },
)
const id = 'range' + useId()
// Figma layer bounds in the two design coordinate systems, followed by gradient endpoints.
type Layer = [number, number, number, number, string, string, number]
const opening: Layer[] = [
  [-100, 325, 1932, 785, '686967', 'c8c8c4', 52],
  [-100, 308, 1932, 802, '353634', 'b4b5b0', 62],
  [-100, 481, 1932, 629, '464744', 'd4d4d1', 62],
  [-100, 551, 1932, 559, '555653', 'c9cac6', 58],
  [-100, 683, 1932, 427, '292a28', '858681', 67],
  [-100, 481, 1932, 496, '161715', '232421', 100],
]
const closing: Layer[] = [
  [0, 523, 1441, 585, '858682', 'dadbd7', 52],
  [0, 510, 1441, 598, '383936', 'c4c5c1', 62],
  [0, 639, 1441, 469, '545550', 'dfe0dc', 62],
  [0, 691, 1441, 417, '65665f', 'd3d4d0', 58],
  [0, 790, 1441, 318, '3d3e3a', '858680', 67],
  [0, 657, 1441, 370, '191a18', '1b1c1a', 100],
]
const career: Layer[] = [
  [-85, 680, 1640, 820, '839798', 'f0dac8', 36],
  [-40, 445, 2570, 1000, '598280', 'c1d9ce', 43],
  [-125, 615, 1600, 740, '486468', '9aafac', 42],
  [-120, 692, 1690, 720, '384b53', '829491', 38],
  [-35, 760, 1550, 520, '2e393e', '647578', 40],
  [-200, 745, 1680, 570, '1e2527', '20211f', 36],
]
const skills: Layer[] = [
  [-170, 321, 1900, 1440, 'f0e2b9', 'a7d5cb', 24],
  [310, 135, 1740, 1590, 'ffa69e', 'faf3dd', 24],
  [-240, 493, 1780, 1200, '89c9be', '497582', 24],
  [-120, 980, 1690, 720, '384b53', '829491', 38],
  [-180, 661, 1650, 885, '598098', '202632', 24],
  [-200, 1000, 1680, 570, '1e2527', '20211f', 36],
]
const mobileBounds = [
  [
    [-129, 352, 815, 406],
    [-129, 305, 815, 452],
    [-129, 422, 815, 335],
    [-129, 465, 815, 293],
    [-129, 535, 815, 222],
    [-129, 520, 815, 238],
  ],
  [
    [-45, 740, 540, 323],
    [-18, 551, 770, 556],
    [-40, 658, 468, 376],
    [-80, 706, 500, 355],
    [-35, 755, 490, 300],
    [-73, 783, 520, 336],
  ],
  [
    [-45, 284, 540, 323],
    [-36, 213, 563, 360],
    [-90, 329, 507, 296],
    [-80, 920, 500, 355],
    [-116, 395, 560, 253],
    [-73, 920, 520, 336],
  ],
  [
    [-67, 645, 550, 215],
    [-67, 620, 550, 240],
    [-67, 682, 550, 178],
    [-67, 705, 550, 155],
    [-67, 742, 550, 118],
    [-67, 734, 550, 126],
  ],
]
const skillOrder = [1, 0, 2, -1, 3, -1]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const layers = computed(() => {
  const { mobile, phase, hero, travel, climb } = props
  const step = hero ? 0 : phase <= 1 ? 1 : 2
  const frames = [opening, career, skills, closing]
  const progress = hero ? 0 : phase - step + 1
  const list = ridges.map((path, i) => {
    const start = frames[step]![i]!,
      end = frames[step + 1]![i]!
    const t = ramp(progress, 0.02 * i, 0.9 + 0.02 * i)
    const at = (k: 0 | 1 | 2 | 3) =>
      mobile
        ? mix(mobileBounds[step]![i]![k]!, mobileBounds[step + 1]![i]![k]!, t)
        : mix(start[k], end[k], t)
    const color = (k: 4 | 5) => {
      const a = hero && mobile ? closing[i]![k] : start[k],
        b = end[k]
      return t === 0
        ? '#' + a
        : t === 1
          ? '#' + b
          : 'color-mix(in srgb,#' + a + ',#' + b + ' ' + t * 100 + '%)'
    }
    const split = hero ? 0 : 1 - Math.abs(1 - phase)
    // Zoom around the summit, then pull back as the colored layers part.
    const swell = hero ? 0 : Math.sin(progress * Math.PI) ** 2
    const zoom = hero ? 1 + travel * 0.32 : 1 + swell * 0.44
    const x = at(0) * zoom - (zoom - 1) * (mobile ? 220 : 900)
    const lift =
      skillOrder[i] !== -1 && phase <= 1
        ? Math.sin(
            ramp(phase, 0.42 + skillOrder[i]! * 0.09, 0.88 + skillOrder[i]! * 0.035) * Math.PI,
          ) * 48
        : 0
    const rise = props.crest * (mobile ? 310 : 220) * (1 - i * 0.09)
    const y =
      at(1) -
      rise -
      lift -
      swell * (mobile ? 95 : 138) * (1 - i * 0.11) -
      (hero ? travel * (210 + i * 78) : 0) +
      (i > 1 ? climb * (i - 1) * 4 : 0)
    const skill = skillOrder[i]!
    return {
      path,
      i,
      x,
      y,
      w: at(2) * zoom,
      h: at(3) * zoom + rise,
      a: color(4),
      b: color(5),
      end: mobile ? 74 : mix(start[6], end[6], t),
      opacity: i === 0 ? 1 - swell : skill === -1 ? 1 - split : 1,
      skill,
    }
  })
  if (!hero && phase > 0.5 && phase < 1.5) list.unshift(...list.splice(1, 1))
  return list
})
const pieces = computed(() => (props.mobile ? 5 : 6))
function shift(i: number) {
  if (props.fragment < 0) return 0
  if (props.mobile) return [-12, 14, -4, 20, -21][(i + props.fragment) % 5]
  return Math.floor(i / 2) === props.fragment ? (i % 2 ? -50 : -24) : 10
}
</script>

<template>
  <svg
    aria-hidden="true"
    class="range"
    :style="{ filter: climb ? 'saturate(' + (1 - 0.8 * climb) + ')' : undefined }"
    :viewBox="mobile ? '0 0 390 844' : '0 0 1440 900'"
    preserveAspectRatio="none"
  >
    <defs>
      <linearGradient v-for="l in layers" :id="id + l.i" :key="l.i" x2="0" y2="1">
        <stop :stop-color="l.a" />
        <stop :offset="l.end + '%'" :stop-color="l.b" />
      </linearGradient>
      <linearGradient :id="id + 'veil'">
        <stop offset=".42" stop-color="#20211f" />
        <stop offset=".72" stop-color="#20211f" stop-opacity="0" />
      </linearGradient>
      <linearGradient :id="id + 'floor'" x2="0" y2="1">
        <stop stop-color="#20211f" stop-opacity="0" />
        <stop offset=".26" stop-color="#20211f" />
      </linearGradient>
      <g :id="id + 'scene'">
        <g v-for="l in layers" :key="l.i" :opacity="l.opacity">
          <path
            v-if="!hero || mobile || l.i !== 5"
            :d="l.path"
            :fill="'url(#' + id + l.i + ')'"
            :transform="`translate(${l.x} ${l.y}) scale(${l.w / 1000} ${l.h / 1000})`"
            :style="
              !hero && phase === 1 && active !== -1
                ? {
                    opacity: active === l.skill ? 1 : 0.53,
                    translate: active === l.skill ? (mobile ? '0 -34px' : '0 -48px') : 'none',
                  }
                : {}
            "
          />
        </g>
      </g>
    </defs>
    <template v-if="hero">
      <use :href="'#' + id + 'scene'" class="still" :class="{ fragmented: fragment >= 0 }" />
      <g class="pieces" :class="{ moving: fragment >= 0 }">
        <svg
          v-for="i in pieces"
          :key="i"
          :x="((i - 1) * 100) / pieces + '%'"
          :width="100 / pieces + 0.25 + '%'"
          height="100%"
          overflow="hidden"
        >
          <use
            :href="'#' + id + 'scene'"
            :x="-(i - 1) * (mobile ? 78 : 240)"
            :style="{ translate: '0 ' + shift(i - 1) + 'px' }"
          />
        </svg>
      </g>
      <path
        v-if="!mobile"
        :d="ridges[5]"
        :fill="'url(#' + id + '5)'"
        :transform="`translate(-100 ${481 - travel * 600}) scale(1.932 ${0.496 + travel * 0.7})`"
      />
      <rect v-else :y="682 - travel * 600" width="390" height="844" fill="#1b1c1a" />
    </template>
    <template v-else>
      <use :href="'#' + id + 'scene'" />
      <rect
        v-if="!mobile"
        width="100%"
        height="100%"
        :fill="'url(#' + id + 'veil)'"
        :opacity="1 - Math.abs(phase - 1)"
      />
      <rect
        v-else
        :y="844 - 390 * (1 - Math.abs(phase - 1)) ** 2"
        width="390"
        height="390"
        :fill="'url(#' + id + 'floor)'"
        :opacity="1 - Math.abs(phase - 1)"
      />
    </template>
  </svg>
</template>
<style scoped>
.range {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.still {
  transition: opacity 0s 0.46s;
}
.still.fragmented {
  opacity: 0;
  transition-delay: 0s;
}
.pieces {
  opacity: 0;
  transition: opacity 0s 0.46s;
}
.moving {
  opacity: 1;
  transition-delay: 0s;
}
use,
path {
  transition:
    translate 0.46s var(--ease-out),
    opacity 0.42s;
}
</style>
