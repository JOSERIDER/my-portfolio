<script setup lang="ts">
import { ref, toRef, useTemplateRef } from 'vue'
import { useMountainTransition } from '@/composables/useMountainTransition'
import mountain from '@/assets/strata.webp'
import { skills } from '@/data/portfolio'
import { numberLabel } from '@/utils/formatting'

// Each path covers the mountain down to a seam in the original 1448 × 1086 artwork.
// Even-odd clipping leaves only the band between two consecutive seams.
const seams = [
  '',
  'M0 0H1448V400L1270 420C1200 428 1152 485 1035 468C845 438 859 561 694 554Q614 550 535 590L0 810Z',
  'M0 0H1448V564L1306 594C1242 600 1195 655 1102 643C992 628 962 612 854 675S690 697 621 699S463 752 384 774L0 922Z',
  'M0 0H1448V755L1346 774C1260 792 1251 819 1135 798C954 762 888 892 723 873C539 829 463 921 328 952L0 1060Z',
  'M0 0H1448V1086H0Z',
]
const props = defineProps<{ approach: number }>()
const active = ref<number>()
const tilt = ref(0)
const { pick } = useMountainTransition(
  useTemplateRef<HTMLElement>('skillsSection'),
  active,
  tilt,
  toRef(props, 'approach'),
)

function rotate(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  tilt.value = ((event.clientX - bounds.left) / bounds.width - 0.5) * 7
}
</script>

<template>
  <section
    id="habilidades"
    ref="skillsSection"
    aria-labelledby="skills-title"
    class="wrap grid min-h-svh content-center pt-18 pb-12"
  >
    <h2 id="skills-title" class="caption text-icy-aqua">Technical Skills</h2>
    <p
      class="mt-2 text-balance font-display text-[clamp(40px,5.25vw,80px)] leading-none font-medium tracking-tight"
    >
      Built from the ground up.
    </p>
    <p class="mt-3 font-sans text-paper/75 text-[clamp(15px,1.25vw,18px)]">
      Every summit starts with solid foundations.
    </p>
    <div class="diagram" @pointermove="rotate" @pointerleave="tilt = 0">
      <div class="mountain" aria-hidden="true" :style="{ '--tilt': tilt + 'deg' }">
        <div class="survey absolute inset-0">
          <canvas
            class="strata absolute inset-0 size-full"
            @pointermove="pick"
            @pointerdown="pick"
            @pointerleave="active = undefined"
          />
          <div class="relief absolute inset-0">
            <svg class="absolute size-0">
              <defs>
                <clipPath
                  v-for="(_, i) in skills"
                  :id="'band-' + i"
                  :key="i"
                  clipPathUnits="objectBoundingBox"
                >
                  <path
                    clip-rule="evenodd"
                    :transform="`scale(${1 / 1448} ${1 / 1086})`"
                    :d="seams[i] + ' ' + seams[i + 1]"
                  />
                </clipPath>
              </defs>
            </svg>
            <div
              v-for="(skill, i) in skills"
              :key="skill.category"
              class="layer"
              :class="{ highlight: active === i }"
              :style="{ '--index': i }"
            >
              <img
                :src="mountain"
                width="1448"
                height="1086"
                loading="lazy"
                decoding="async"
                alt=""
                :style="{ clipPath: `url(#band-${i})` }"
                @pointerenter="active = i"
                @pointerleave="active = undefined"
              />
              <span class="marker">{{ numberLabel(i) }}</span>
            </div>
          </div>
        </div>
      </div>
      <dl>
        <div
          v-for="(skill, i) in skills"
          :key="skill.category"
          class="skill"
          :class="{ highlight: active === i }"
          :style="{ '--index': i }"
          @pointerenter="active = i"
          @pointerleave="active = undefined"
        >
          <dt class="font-display font-medium tracking-tight leading-tight">
            <span aria-hidden="true" class="number font-mono">{{ numberLabel(i) }}</span>
            <span>{{ skill.category }}</span>
          </dt>
          <dd class="font-sans text-paper/75">{{ skill.technologies.join(' · ') }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.strata {
  display: none;
}

.diagram {
  position: relative;
  margin-top: 1.5rem;
  view-timeline: --diagram;
}
.mountain {
  position: relative;
  width: 61%;
  aspect-ratio: 4/3;
}
.layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
img {
  width: 100%;
  pointer-events: auto;
}
.layer,
.skill {
  --level: calc(35% + var(--index) * 17%);
  --spread: calc((var(--index) - 1.5) * min(1.25vw, 18px));
}
.marker {
  position: absolute;
  top: var(--level);
  left: 74%;
  translate: -50% -50%;
  border-radius: 50%;
  border: 2px solid var(--color-accent);
  background: var(--color-paper);
  width: 13px;
  height: 13px;
  font-size: 0;
}
.skill {
  position: absolute;
  left: 66%;
  top: var(--level);
  transform: translateY(-50%);
  font-size: clamp(24px, 2.6vw, 38px);
  width: 34%;
}
.skill::before {
  content: '';
  position: absolute;
  top: 50%;
  right: calc(100% + 1.5vw);
  width: calc(61.35% - 1.5vw - 5px);
  height: 1px;
  background: var(--color-light-blue);
}
.number {
  display: none;
}
dd {
  font-size: clamp(14px, 1.42vw, 20px);
}
.highlight dt {
  color: var(--color-icy-aqua);
}
.highlight .marker {
  background: var(--color-powder-blush);
}
@media (prefers-reduced-motion: no-preference) {
  .relief {
    transform: perspective(1100px) rotateY(var(--tilt));
    transition: transform 350ms ease-out;
  }
  img {
    transition: transform 300ms var(--ease-out);
  }
  .highlight img {
    transform: translateX(-1.5%);
  }
  @supports (animation-timeline: view()) {
    .layer,
    .skill {
      animation: separate linear both;
      animation-timeline: --diagram;
    }
  }
}
@keyframes separate {
  0%,
  100% {
    translate: 0 0;
  }
  36%,
  64% {
    translate: 0 var(--spread);
  }
}
@media (width < 900px) {
  .mountain {
    width: min(100%, 440px);
    margin: auto;
  }
  .diagram {
    margin-top: 1rem;
  }
  dl {
    margin: 1.5rem auto 0;
    max-width: 440px;
  }
  .skill {
    position: static;
    width: 100%;
    transform: none;
    animation: none;
    font-size: 21px;
    padding: 10px 0 10px 40px;
    border-top: 1px solid color-mix(in srgb, var(--color-paper) 22%, transparent);
  }
  .skill::before {
    display: none;
  }
  .marker,
  .number {
    display: grid;
    place-items: center;
    font-size: 11px;
    width: 26px;
    height: 26px;
    color: var(--color-accent);
    border: 1px solid;
    border-radius: 50%;
  }
  .number {
    letter-spacing: normal;
    float: left;
    margin-left: -40px;
  }
  .number {
    color: var(--color-icy-aqua);
  }
  .highlight .number {
    color: var(--color-ink);
    background: var(--color-powder-blush);
  }
}
</style>
