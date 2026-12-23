<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { experience } from '@/data/portfolio'
import ExperienceTrail from './ExperienceTrail.vue'
import RidgeLayers from '@/components/ui/RidgeLayers.vue'
import dawnRidgelines from '@/assets/contours/dawnRidgelines.svg?raw'
import { getWave } from '@/data/waves'
import { useCareerScroll } from '@/composables/useCareerScroll'

const track = useTemplateRef('track')
const finalCrest = getWave(experience[experience.length - 1]!.period).wave.tops[0]!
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
              <span>Select a year to explore</span>
            </p>
          </div>
          <div aria-live="polite" aria-atomic="true" class="job">
            <article :key="job.company">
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
.crossing {
  --dive-distance: 60svh;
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
    height: calc(var(--stops) * clamp(280px, 48svh, 620px));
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
    --years: clamp(0, (var(--journey, 0) - 0.0833) / 0.8334, 1);
    display: block;
    position: absolute;
    inset: 36% 0 0;
    overflow: hidden;
    mask: linear-gradient(transparent, black 16%);
  }
  .coast {
    position: absolute;
    inset: 8% -14% auto;
    height: 58%;
    opacity: 0.62;
    /* The coast dissolves before its base shows in the troughs. */
    mask: linear-gradient(black 45%, transparent 96%);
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
    content: '';
    position: absolute;
    inset: -130%;
    background: radial-gradient(closest-side, --alpha(var(--sky) / 42%) 20%, transparent);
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
  position: absolute;
  inset: 0 0 66.667%;
  pointer-events: none;
  background: linear-gradient(var(--foam), transparent);
  opacity: 0;
  --motion: dim;
  --curve: var(--smooth);
}
.career {
  position: relative;
  color: var(--deep);
  background: linear-gradient(var(--foam), #e7f2eb 38%, #b5d8d2 60%, var(--deep));
  min-height: max(790px, 70.14vw);
}
.copy {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 45.4%;
  padding: 6.32vw var(--spacing-gutter) 0;
}
.hint {
  margin-top: 2.4vw;
  font-size: clamp(16px, 1.46vw, 28px);
  letter-spacing: -0.02em;
}
.job {
  margin-top: 0.7vw;
}
article {
  display: grid;
  gap: clamp(9px, 0.9vw, 22px);
  font-size: clamp(17px, 1.6vw, 32px);
  line-height: 1.35;
  letter-spacing: -0.02em;
  animation: read 0.5s var(--ease-out);
}
@keyframes read {
  from {
    opacity: 0;
    translate: 0 6px;
  }
}
.micro {
  font-size: 13px;
}
h3 {
  font-size: 4.17vw;
  line-height: 1;
  font-weight: 500;
  letter-spacing: -0.05em;
}
h3.long {
  font-size: 3.4vw;
}
article p:last-child {
  font-size: clamp(16px, 1.46vw, 30px);
}
@media (width<900px) {
  .career {
    min-height: 0;
    padding-bottom: clamp(370px, 54svh, 580px);
  }
  .copy {
    display: block;
    padding-top: 34px;
  }
  .job {
    margin-top: 34px;
    min-height: 207px;
  }
  .hint {
    position: absolute;
    top: 100%;
    margin-top: 12px;
    font-size: 14px;
  }
  h3 {
    font-size: clamp(34px, 8vw, 48px);
  }
  h3.long {
    font-size: clamp(26px, 6.8vw, 43px);
  }
}
@media (prefers-reduced-motion: no-preference) and (width < 900px) {
  .career {
    min-height: 100svh;
    padding-bottom: max(265px, 42svh);
  }
  .copy {
    padding-top: clamp(16px, 4svh, 34px);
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
    padding-top: 5svh;
  }
  .job h3 {
    font-size: min(4.17vw, 6svh);
  }
  .job h3.long {
    font-size: min(3.4vw, 5svh);
  }
  .job article {
    font-size: clamp(16px, 2.4svh, 26px);
    gap: 1svh;
  }
  .job article p:last-child {
    font-size: clamp(15px, 2.2svh, 24px);
  }
}
</style>
