<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { experience } from '@/data/portfolio'
import ExperienceTrail from './ExperienceTrail.vue'
import RidgeLayers from '@/components/ui/RidgeLayers.vue'
import dawnRidgelines from '@/assets/contours/dawnRidgelines.svg?raw'
import { getWave } from '@/data/waves'
import { useCareerScroll } from '@/composables/useCareerScroll'

const track = useTemplateRef('track')
const finalCrest = getWave(experience.at(-1)!.period).tops[0]!
const { selected, position, choose } = useCareerScroll(track, experience.length, finalCrest)
const job = computed(() => experience[selected.value]!)
</script>
<template>
  <section class="panel crossing" aria-labelledby="career-title">
    <div
      ref="track"
      class="track"
      :style="{ '--stops': experience.length, '--crest': finalCrest + '%' }"
    >
      <div class="career">
        <div class="foam enter-scene" aria-hidden="true"></div>
        <div class="shore" aria-hidden="true">
          <div class="daystar"></div>
          <RidgeLayers class="coast" :source="dawnRidgelines" />
        </div>
        <div class="copy enter-scene">
          <div>
            <h2 id="career-title">Experience</h2>
            <p class="hint">
              <span>Scroll or select a year</span>
              <span>Select a year</span>
            </p>
          </div>
          <div aria-live="polite" aria-atomic="true" class="job">
            <article :key="selected">
              <p class="micro">{{ job.period }}</p>
              <h3 :class="{ long: job.company.length > 18 }">
                {{ job.company }}
              </h3>
              <p>{{ job.role }}</p>
              <p>{{ job.description }}</p>
            </article>
          </div>
        </div>
        <ExperienceTrail
          :model-value="selected"
          :position="position"
          @update:model-value="choose"
        />
      </div>
    </div>
  </section>
</template>
<style scoped>
@reference "../../assets/main.css";

.crossing {
  --dive-distance: 40svh;
  background: linear-gradient(var(--foam), var(--deep) 60%);
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) and (animation-range: entry-crossing) and
    (timeline-scope: --dive) {
    .crossing {
      padding-bottom: var(--dive-distance);
    }
  }
}
.track {
  position: relative;
  overflow-anchor: none;
}
.shore,
.hint span:first-child {
  display: none;
}
@media (prefers-reduced-motion: no-preference) {
  .track::after {
    content: '';
    display: block;
    height: calc(var(--stops) * clamp(240px, 40svh, 520px));
  }
  .track .career {
    position: sticky;
    top: 0;
  }
  .copy {
    --from: 9;
  }
  /* The sun travels back through the years above a coast that the swell slowly covers. */
  .shore {
    @apply eased;
    --tone: black;
    --stop: 16%;
    --years: clamp(0, (var(--journey, 0) - 0.0833) / 0.8334, 1);
    display: block;
    position: absolute;
    inset: 36% 0 0;
    overflow: hidden;
    mask: linear-gradient(var(--rise));
  }
  .coast {
    @apply eased;
    --start: 45%;
    --stop: 96%;
    position: absolute;
    inset: 8% -14% auto;
    height: 58%;
    opacity: 0.62;
    /* The coast dissolves before its base shows in the troughs. */
    mask: linear-gradient(var(--fall));
    --mist: 0.8;
    --mist-color: #e7f2eb;
    --lit: 0.55;
    transform: translateY(calc(var(--journey, 0) * 9svh));
  }
  .coast :deep(:is(.ridge, .mist)) {
    transform: translateX(calc((var(--journey, 0) - 0.5) * (2vw + var(--near) * 20vw)));
  }
  .daystar {
    position: absolute;
    top: 14%;
    left: 86.1%;
    width: max(11vw, 84px);
    aspect-ratio: 1;
    border-radius: 50%;
    background: linear-gradient(#ffe9bf, var(--sunset));
    opacity: 0.75;
    translate: -50% 0;
    transform: translate(
      calc(var(--years) * -72.2vw),
      calc((0.5 - var(--years)) * (0.5 - var(--years)) * 24svh)
    );
  }
  .daystar::before {
    @apply eased;
    --tone: --alpha(var(--sky) / 42%);
    --start: 20%;
    --stop: 100%;
    content: '';
    position: absolute;
    inset: -130%;
    background: radial-gradient(closest-side, var(--fall));
  }
  .job article {
    opacity: calc(0.4 + var(--calm, 1) * 0.6);
    transform: translateY(calc(var(--turn, 0) * -2.6svh));
  }
  .hint span:first-child {
    display: inline;
  }
  .hint span:last-child {
    display: none;
  }
  .hint::after {
    content: '';
    display: block;
    height: 2px;
    margin-top: 12px;
    width: min(220px, 33vw);
    background: var(--deep);
    transform-origin: left;
    transform: scaleX(calc(0.06 + var(--journey, 0) * 0.94));
  }
}
.foam {
  @apply eased;
  --tone: var(--foam);
  position: absolute;
  inset: 0 0 66.667%;
  pointer-events: none;
  background: linear-gradient(var(--fall));
  opacity: 0;
  --motion: dim;
  --curve: var(--smooth);
}
.career {
  position: relative;
  color: var(--deep);
  background: linear-gradient(var(--foam), #e7f2eb 38%, #b5d8d2 var(--haze, 60%), var(--deep));
  min-height: max(790px, 70.14vw);
}
.copy {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 45.4%;
  padding: max(6.32vw, var(--bar) + 24px) var(--spacing-gutter) 0;
}
.hint {
  margin-top: 2.4vw;
  font-size: clamp(1rem, 1.46vw, 1.75rem);
  letter-spacing: -0.02em;
}
.job {
  margin-top: 0.7vw;
}
article {
  display: grid;
  gap: clamp(9px, 0.9vw, 22px);
  font-size: clamp(1.0625rem, 1.6vw, 2rem);
  line-height: 1.35;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}
.micro {
  font-size: 0.8125rem;
}
h3 {
  font-size: 4.17vw;
  line-height: 1;
}
h3.long {
  font-size: 3.1vw;
}
article p:last-child {
  font-size: clamp(1rem, 1.46vw, 1.875rem);
}
@media (width<900px) {
  .career {
    /* The years are smaller here, so the haze stays light until the water. */
    --haze: 78%;
    min-height: 0;
    padding-bottom: clamp(370px, 54svh, 580px);
  }
  .copy {
    display: block;
    padding-top: calc(var(--bar) + 20px);
  }
  .job {
    margin-top: 34px;
    min-height: 207px;
  }
  .hint {
    position: absolute;
    top: 100%;
    margin-top: 12px;
    font-size: 0.875rem;
  }
  h3 {
    font-size: clamp(2.125rem, 8vw, 3rem);
  }
  h3.long {
    font-size: clamp(1.25rem, 6.4vw, 2.6875rem);
  }
}
@media (prefers-reduced-motion: no-preference) and (width < 900px) {
  .career {
    min-height: 100svh;
    padding-bottom: max(265px, 42svh);
  }
  .copy {
    padding-top: calc(var(--bar) + clamp(8px, 2svh, 20px));
  }
  .job {
    margin-top: 20px;
    min-height: max(190px, 29svh);
  }
  .hint {
    margin-top: 0;
  }
  .hint::after {
    margin-top: 5px;
  }
}
@media (prefers-reduced-motion: no-preference) and (width >= 900px) {
  .career {
    min-height: max(100svh, min(70.14vw, 114svh), 700px);
  }
}
@media (width >= 900px) and (min-aspect-ratio: 17/10) and (prefers-reduced-motion: no-preference) {
  .copy {
    padding-top: max(5svh, var(--bar) + 16px);
  }
  .job h3 {
    font-size: min(4.17vw, 6svh);
  }
  .job h3.long {
    font-size: min(3.1vw, 5svh);
  }
  .job article {
    font-size: clamp(1rem, 2.4svh, 1.625rem);
    gap: 1svh;
  }
  .job article p:last-child {
    font-size: clamp(0.9375rem, 2.2svh, 1.5rem);
  }
}
</style>
