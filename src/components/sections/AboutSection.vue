<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'
import { experienceYears, jobs, profile } from '@/data/portfolio'
import { plural } from '@/utils/plural'
import UiProfileLinks from '@/components/ui/UiProfileLinks.vue'

const years = experienceYears()
const companyCount = new Set(jobs().map(({ company }) => company)).size
const outdoors = ref(false)
const open = ref(false)
const more = useTemplateRef('more')

async function toggle() {
  open.value = !open.value
  let height = more.value?.offsetHeight ?? 0
  await nextTick()
  // The page gets shorter while the text closes. Scroll by the same distance, so the button
  // stays in view and the wave of the next scene does not reach the reader.
  function follow() {
    if (open.value || !more.value) return
    const top = document.getElementById('sobre-mi')?.getBoundingClientRect().top ?? 0
    const current = more.value.getBoundingClientRect().height
    // Stop at the start of About, because the opening scene plays above it.
    window.scrollBy({ top: Math.max(current - height, Math.min(top, 0)), behavior: 'instant' })
    height = current
    if (height) requestAnimationFrame(follow)
  }
  follow()
}
</script>
<template>
  <section class="panel about" aria-labelledby="about-title">
    <button
      type="button"
      class="portrait"
      :aria-pressed="outdoors"
      aria-label="Show off-the-clock photo"
      @click="outdoors = !outdoors"
    >
      <span class="photos shoreline">
        <img src="@/assets/about-me/sobre-mi.webp" alt="José Alvarez" loading="lazy" />
        <img
          class="off"
          src="@/assets/about-me/off-the-clock.webp"
          alt="Watching the sunset over the hills"
          loading="lazy"
        />
      </span>
      <span class="micro">{{ outdoors ? 'Off' : 'On' }} the clock &nbsp; ⇄</span>
    </button>
    <div class="bio">
      <h2 id="about-title">About me</h2>
      <p>
        I’m José, a Frontend Engineer in Algeciras, in the south of Spain. I’ve been doing this for
        over five years.
      </p>
      <p>
        I led frontend development at Wegow, built Divilo’s web dashboard from scratch and worked
        with the designers at FROGED on a shared UI library.
      </p>
      <p>Off the clock, I run mountain trails and surf.</p>
      <div id="about-more" ref="more" class="more" :class="{ open }">
        <div class="story">
          <h3>On the clock</h3>
          <p>
            I started as an intern at Kaikoo, working with Vue.js and Nuxt, and kept using both at
            Wegow. I moved to Angular at FROGED, where I also turned the app into a PWA. I still
            work with Angular at NextPort.AI.
          </p>
          <p>
            I want the things I build to feel as good on a phone as they do on a big screen, and to
            work if all you have is a keyboard.
          </p>
          <h3>Off the clock</h3>
          <p>
            I also build projects of my own, like a teleprompter that follows your voice and an
            interactive menu for a bar in Algeciras.
          </p>
        </div>
      </div>
      <button
        type="button"
        class="toggle pressable"
        :aria-expanded="open"
        aria-controls="about-more"
        @click="toggle"
      >
        See {{ open ? 'less' : 'more' }}
        <span aria-hidden="true">{{ open ? '−' : '+' }}</span>
      </button>
      <div v-if="years || companyCount" class="stats micro">
        <span v-if="years">
          <b>{{ profile.years }}</b>
          {{ plural(profile.years, 'year') }}
        </span>
        <span v-if="companyCount">
          <b>{{ companyCount }}</b>
          {{ plural(companyCount, 'company', 'companies') }}
        </span>
      </div>
      <div class="links micro"><UiProfileLinks /></div>
    </div>
  </section>
</template>
<style scoped>
.about {
  display: grid;
  /* The text shares its left edge with the second column of Experience and Contact. */
  grid-template-columns: 41.67vw 45.4%;
  justify-content: space-between;
  align-items: start;
  min-height: 65.97vw;
  padding: max(5.49vw, var(--bar) + 12px) var(--spacing-gutter) 6.6vw;
  /* The daylight keeps its place when See more makes the section taller. */
  --day: min(65.97vw, 100%);
  background: linear-gradient(
    var(--sand),
    var(--shell) calc(var(--day) / 2),
    var(--foam) var(--day)
  );
  color: var(--deep);
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) and (animation-range: entry-crossing) {
    /* The page almost stops while the wave of the next scene breaks over it. */
    .about {
      animation: hold linear both;
      animation-timeline: --scene;
      animation-range: cover calc(100% - 85svh) cover 100%;
    }
    .photos img {
      animation: recede linear both;
      animation-timeline: --scene;
      animation-range: cover calc(100% - 85svh) cover 100%;
    }
  }
}
/* About leaves while the water covers the screen, so it never shows behind the wave. */
@keyframes hold {
  99% {
    opacity: 1;
  }
  to {
    transform: translateY(68svh);
    opacity: 0;
  }
}
@keyframes recede {
  to {
    transform: translateY(7%) scale(1.14);
  }
}
.portrait {
  text-align: left;
}
.photos {
  position: relative;
  display: block;
  aspect-ratio: 600/742;
  transition: clip-path 0.4s var(--ease-out);
}
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition:
    opacity 0.4s,
    scale 0.4s var(--ease-out);
}
.off {
  opacity: 0;
  scale: 1.04;
}
[aria-pressed='true'] .off {
  opacity: 1;
  scale: 1;
}
/* The same number of points as the first shoreline, so one wave turns into the other. */
[aria-pressed='true'] .photos {
  --cut: 18%;
  clip-path: polygon(
    0 0,
    100% 0,
    100% calc(100% - var(--cut) * 0.696),
    97.92% calc(100% - var(--cut) * 0.719),
    95.83% calc(100% - var(--cut) * 0.747),
    93.75% calc(100% - var(--cut) * 0.781),
    91.67% calc(100% - var(--cut) * 0.821),
    89.58% calc(100% - var(--cut) * 0.865),
    87.5% calc(100% - var(--cut) * 0.903),
    85.42% calc(100% - var(--cut) * 0.935),
    83.33% calc(100% - var(--cut) * 0.96),
    81.25% calc(100% - var(--cut) * 0.979),
    79.17% calc(100% - var(--cut) * 0.992),
    77.08% calc(100% - var(--cut) * 0.999),
    75% calc(100% - var(--cut) * 1),
    72.92% calc(100% - var(--cut) * 0.995),
    70.83% calc(100% - var(--cut) * 0.985),
    68.75% calc(100% - var(--cut) * 0.969),
    66.67% calc(100% - var(--cut) * 0.95),
    64.58% calc(100% - var(--cut) * 0.926),
    62.5% calc(100% - var(--cut) * 0.898),
    60.42% calc(100% - var(--cut) * 0.866),
    58.33% calc(100% - var(--cut) * 0.831),
    56.25% calc(100% - var(--cut) * 0.794),
    54.17% calc(100% - var(--cut) * 0.754),
    52.08% calc(100% - var(--cut) * 0.711),
    50% calc(100% - var(--cut) * 0.67),
    47.92% calc(100% - var(--cut) * 0.629),
    45.83% calc(100% - var(--cut) * 0.591),
    43.75% calc(100% - var(--cut) * 0.554),
    41.67% calc(100% - var(--cut) * 0.519),
    39.58% calc(100% - var(--cut) * 0.487),
    37.5% calc(100% - var(--cut) * 0.457),
    35.42% calc(100% - var(--cut) * 0.429),
    33.33% calc(100% - var(--cut) * 0.405),
    31.25% calc(100% - var(--cut) * 0.383),
    29.17% calc(100% - var(--cut) * 0.364),
    27.08% calc(100% - var(--cut) * 0.349),
    25% calc(100% - var(--cut) * 0.337),
    22.92% calc(100% - var(--cut) * 0.329),
    20.83% calc(100% - var(--cut) * 0.325),
    18.75% calc(100% - var(--cut) * 0.324),
    16.67% calc(100% - var(--cut) * 0.327),
    14.58% calc(100% - var(--cut) * 0.334),
    12.5% calc(100% - var(--cut) * 0.346),
    10.42% calc(100% - var(--cut) * 0.361),
    8.33% calc(100% - var(--cut) * 0.381),
    6.25% calc(100% - var(--cut) * 0.404),
    4.17% calc(100% - var(--cut) * 0.432),
    2.08% calc(100% - var(--cut) * 0.465),
    0% calc(100% - var(--cut) * 0.497)
  );
}
.portrait .micro {
  display: block;
  margin-top: 12px;
}
.bio {
  margin-top: 6.04vw;
  font-size: clamp(1rem, 1.35vw, 1.6875rem);
  line-height: 1.45;
  letter-spacing: -0.043em;
  color: #145366;
}
h2 {
  color: var(--deep);
  margin-bottom: 1.66vw;
}
p {
  max-width: 29.5em;
}
p + p {
  margin-top: 1.25vw;
}
.bio > p:last-of-type {
  margin-top: 1.74vw;
}
.more {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  --pace: 200ms;
  transition:
    grid-template-rows var(--pace) var(--ease-out),
    visibility var(--pace);
}
.story {
  min-height: 0;
  overflow: hidden;
  opacity: 0;
  transition: opacity var(--pace) var(--ease-out);
}
.more.open {
  --pace: 280ms;
  grid-template-rows: 1fr;
  visibility: visible;
  .story {
    opacity: 1;
  }
}
h3 {
  padding-top: 2.08vw;
  font-size: clamp(1.375rem, 1.94vw, 2.5rem);
  line-height: 1.2;
  color: var(--deep);
}
h3 + p,
.story p + p {
  margin-top: 0.83vw;
}
.toggle {
  display: block;
  min-height: 44px;
  margin: 0.35vw 0 2.5vw;
  font: 0.9375rem/1.2 var(--font-mono);
  letter-spacing: 0.02em;
  color: var(--deep);
}
.stats,
.links {
  display: flex;
  gap: 3.3vw;
}
b {
  display: block;
  font: 500 clamp(1.875rem, 2.5vw, 3rem)/1.25 var(--font-sans);
  color: var(--deep);
}
.links {
  margin-top: 1.25vw;
  font-size: 0.9375rem;
  color: var(--deep);
}
@media (width<900px) {
  .about {
    display: flex;
    flex-direction: column;
    gap: 30px;
    padding-block: calc(var(--bar) + 20px) 62px;
    --day: min(1000px, 100%);
  }
  .portrait {
    width: 100%;
  }
  .photos {
    aspect-ratio: auto;
    height: clamp(300px, 47svh, 540px);
  }
  .photos img {
    object-position: 50% 30%;
  }
  .bio {
    margin-top: 0;
    font-size: 1.0625rem;
    letter-spacing: -0.02em;
  }
  h2,
  .bio > p + p,
  .links {
    margin-block: 16px;
  }
  .bio > p:last-of-type {
    margin-bottom: 0;
  }
  h3 {
    padding-top: 24px;
  }
  h3 + p,
  .story p + p {
    margin-top: 8px;
  }
  .toggle {
    margin-block: 6px 20px;
  }
  .stats,
  .links {
    gap: 30px;
  }
  .links {
    font-size: 0.8125rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  /* The title arrives first, from behind the phrase of Approach. */
  h2 {
    transform-origin: 0 0;
    white-space: nowrap;
  }
  .bio > :not(h2) {
    opacity: var(--biography, 0);
    transform: translateY(calc((1 - var(--biography, 0)) * 8svh));
  }
  .portrait {
    opacity: var(--portrait, 0);
    transform: translateY(calc((1 - var(--portrait, 0)) * 16svh));
  }
}
@media (width<900px) and (prefers-reduced-motion: no-preference) {
  /* The text sits under the portrait, so quiet water follows it before the wave breaks. */
  .about {
    padding-bottom: calc(62px + 30svh);
  }
}
</style>
