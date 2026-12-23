<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { skills } from '@/data/portfolio'
import SeabedScene from '@/components/ui/SeabedScene.vue'
import SkyParticles from '@/components/ui/SkyParticles.vue'
import { useSwell } from '@/composables/useSwell'

// Progress of the pinned stage. The route ends before the headland closes the scene.
const route = { begin: 0.03, end: 0.64 }
const headland = { begin: 0.57, end: 0.75 }
const covered = ref(false)
const pace = (route.end - route.begin) / Math.max(1, skills.length - 1)
// Each station is at full strength while it crosses the screen.
const stations = skills.map((group, i) => ({
  ...group,
  style: {
    '--begin': route.begin + pace * (i - 1),
    '--end': route.begin + pace * (i + 1),
    '--level': i % 2,
  },
}))
// Text trails behind the scroll and swings back into place, like gear on a moving boat.
const list = useTemplateRef('list')
let shown = 0
useSwell(list, ({ drift }) => {
  if (Math.abs(drift - shown) < 0.001 || covered.value) return
  shown = drift
  Array.from(list.value?.children ?? []).forEach((station, i) => {
    ;(station as HTMLElement).style.transform =
      `translateX(${(drift * (5 + i * 1.5)).toFixed(3)}vw)`
  })
})
</script>
<template>
  <section class="panel pinned toolkit" :class="{ covered }" aria-labelledby="skills-title">
    <div class="expedition">
      <div class="landscape" aria-hidden="true">
        <SeabedScene v-model:covered="covered" :end="headland.end + 0.01" />
        <div class="dusk"></div>
        <SkyParticles scene="skills" />
      </div>
      <h2 id="skills-title">Technical skills</h2>
      <ul ref="list" class="on-pin" :style="{ '--begin': route.begin, '--end': route.end }">
        <li v-for="group in stations" :key="group.category" class="on-pin" :style="group.style">
          <h3>{{ group.category }}</h3>
          <p>{{ group.technologies.join(' / ') }}</p>
        </li>
      </ul>
      <div
        class="course on-pin"
        aria-hidden="true"
        :style="{ '--begin': route.begin, '--end': route.end }"
      ></div>
      <div class="headland" aria-hidden="true">
        <svg
          class="on-pin"
          :style="{ '--begin': headland.begin, '--end': headland.end }"
          viewBox="0 0 2600 1000"
          preserveAspectRatio="none"
        >
          <path
            d="M0 1000 L120 905 L205 880 L300 770 L372 752 L470 610 L540 632 L640 470 L705 452 L800 300 L870 318 L985 140 L1050 118 L1170 -40 H2600 V1000Z"
          />
        </svg>
        <svg
          class="on-pin"
          :style="{ '--begin': headland.begin, '--end': headland.end }"
          viewBox="0 0 2600 1000"
          preserveAspectRatio="none"
        >
          <path
            d="M0 1000 L90 930 L210 850 L265 858 L400 690 L455 676 L560 520 L655 505 L735 372 L790 380 L905 205 L980 190 L1130 -40 H2600 V1000Z"
          />
        </svg>
        <div
          class="on-pin starlight"
          :style="{ '--begin': headland.end - 0.12, '--end': headland.end }"
        >
          <SkyParticles scene="dawn" />
        </div>
      </div>
    </div>
  </section>
</template>
<style scoped>
.course,
.headland {
  display: none;
}
.expedition {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 1fr 45.4%;
  min-height: max(710px, 65.97vw);
  padding: 6.67vw var(--spacing-gutter) 15vw;
  color: #faf6ee;
  background: linear-gradient(var(--deep), #073647 44%, #061d29 77%, #20211f);
}
.dusk {
  position: absolute;
  inset: 70% 0 0;
  background: linear-gradient(transparent, #20211f 94%);
}
h2 {
  margin-left: -0.42vw;
}
ul {
  padding-top: 0.9vw;
}
li {
  min-height: max(110px, 10.76vw);
}
h3 {
  font-size: clamp(28px, 2.99vw, 65px);
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.05em;
}
p {
  font-size: clamp(16px, 1.46vw, 30px);
  letter-spacing: -0.01em;
  word-spacing: 0.35em;
  color: var(--foam);
  margin-top: 0.83vw;
}
@media (width<900px) {
  .expedition {
    display: block;
    padding-block: 64px 206px;
  }
  ul {
    margin-top: 42px;
  }
  p {
    font-size: clamp(14px, 3.8vw, 20px);
  }
}
/* The expedition stays in place while the scroll carries the text and the seabed sideways. */
@media (prefers-reduced-motion: no-preference) {
  .toolkit {
    /* Moving text is a poor anchor when the browser restores the scroll position. */
    overflow-anchor: none;
    /* The first currents extend up into the same water as Experience. */
    overflow: visible;
    clip-path: inset(-65svh 0 0);
  }
  .toolkit::after {
    content: '';
    display: block;
    height: 310svh;
  }
  .expedition {
    position: sticky;
    top: 0;
    display: block;
    height: 100svh;
    min-height: 440px;
    padding: 0;
  }
  .landscape :deep(.stars) {
    display: none;
  }
  .dusk {
    inset: 82% 0 -30%;
    background: linear-gradient(transparent, #03141d 48%);
  }
  .expedition h2 {
    position: absolute;
    z-index: 1;
    top: 9svh;
    left: var(--spacing-gutter);
  }
  ul {
    position: absolute;
    inset-block: 0;
    left: 0;
    display: flex;
    align-items: center;
    width: max-content;
    padding: 0 34vw 0 var(--spacing-gutter);
    --motion: travel;
  }
  /* Stations float at different heights. */
  li {
    flex: none;
    min-width: 58vw;
    min-height: 0;
    padding-right: 9vw;
    will-change: transform;
    translate: 0 calc(var(--level) * 9svh - 5svh);
    --motion: focus;
  }
  li h3 {
    font-size: clamp(56px, min(10.4vw, 21svh), 210px);
    line-height: 1;
    letter-spacing: -0.065em;
    white-space: nowrap;
  }
  li p {
    font-size: clamp(18px, 2.3vw, 44px);
  }
  .course {
    display: block;
    position: absolute;
    left: var(--spacing-gutter);
    bottom: 8svh;
    width: min(220px, 33vw);
    height: 2px;
    background: var(--foam);
    transform-origin: left;
    --motion: advance;
  }
  /* A headland crosses in front of the camera and hides the cut to the night of Contact. */
  .headland {
    display: block;
    position: absolute;
    inset: 0;
    z-index: 2;
    overflow: clip;
    pointer-events: none;
  }
  .headland svg {
    position: absolute;
    inset: 0 auto auto 0;
    width: 260vw;
    height: 100%;
    fill: #0b2a36;
    --motion: headland;
    --from-x: 101vw;
    --to-x: -135vw;
  }
  .headland svg + svg {
    fill: var(--color-surface);
    --from-x: 134vw;
    --to-x: -120vw;
  }
  /* The night of Contact already shines inside the silhouette. */
  .starlight {
    --motion: illuminate;
    position: absolute;
    inset: 0;
  }
  /* Once the headland fills the screen, the scene behind it leaves the compositor. */
  .covered,
  .covered .expedition {
    background: var(--color-surface);
  }
  .covered :is(.landscape, h2, ul, .course, .headland svg) {
    visibility: hidden;
  }
}
</style>
<style>
/* Global keyframes, because scoped styles rename them and --motion would lose the reference. */
@keyframes travel {
  to {
    transform: translateX(calc(100vw - 100%));
  }
}
@keyframes focus {
  0%,
  100% {
    opacity: 0.4;
  }
  50% {
    opacity: 1;
  }
}
@keyframes advance {
  from {
    transform: scaleX(0.06);
  }
}
@keyframes headland {
  from {
    transform: translateX(var(--from-x));
  }
  to {
    transform: translateX(var(--to-x));
  }
}
</style>
