<script setup lang="ts">
import { ref } from 'vue'
import { experience, profile } from '@/data/portfolio'
import UiProfileLinks from '@/components/ui/UiProfileLinks.vue'
const outdoors = ref(false)
const companyCount = new Set(experience.filter((job) => !job.education).map((job) => job.company))
  .size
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
      <span class="photos">
        <img src="@/assets/about-me/sobre-mi.webp" alt="José Alvarez" loading="lazy" />
        <img
          class="off"
          src="@/assets/about-me/off-the-clock.webp"
          alt="Watching the sunset over the hills"
          loading="lazy"
        />
        <img class="shore" src="@/assets/contours/shoreline.svg" alt="" />
        <img class="shore off" src="@/assets/contours/shorelineOff.svg" alt="" />
      </span>
      <span class="micro">{{ outdoors ? 'Off' : 'On' }} the clock &nbsp; ⇄</span>
    </button>
    <div class="bio">
      <h2 id="about-title">About me</h2>
      <p>
        I’m José Alvarez, a Frontend Engineer based in southern Spain with over five years of
        experience building digital products.
      </p>
      <p>
        I’ve led frontend development, built a dashboard from scratch and deployed it on AWS. I work
        with designers to build shared UI libraries.
      </p>
      <p>Off the clock, I run mountain trails and surf in southern Spain.</p>
      <div class="stats micro">
        <span>
          <b>{{ profile.years }}</b>
          years
        </span>
        <span>
          <b>{{ companyCount }}</b>
          companies
        </span>
      </div>
      <div class="links micro"><UiProfileLinks /></div>
    </div>
  </section>
</template>
<style scoped>
.about {
  display: grid;
  grid-template-columns: 41.67vw 1fr;
  gap: 9.18vw;
  align-items: start;
  min-height: 65.97vw;
  padding: 5.49vw var(--spacing-gutter) 6.6vw;
  background: linear-gradient(var(--sand), #faf6ee, var(--foam));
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
    .photos img:not(.shore) {
      animation: recede linear both;
      animation-timeline: --scene;
      animation-range: cover calc(100% - 85svh) cover 100%;
    }
  }
}
@keyframes hold {
  to {
    transform: translateY(68svh);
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
  overflow: hidden;
}
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition:
    opacity 0.65s,
    scale 0.8s var(--ease-out);
}
.shore {
  inset: auto 0 -1px;
  height: 10.15%;
  object-fit: fill;
}
.shore.off {
  width: 165%;
  max-width: none;
  left: -47%;
  height: 18%;
}
.off {
  opacity: 0;
  scale: 1.04;
}
[aria-pressed='true'] .off {
  opacity: 1;
  scale: 1;
}
[aria-pressed='true'] .shore:not(.off) {
  opacity: 0;
}
.portrait .micro {
  display: block;
  margin-top: 12px;
}
.bio {
  margin-top: 6.04vw;
  font-size: clamp(16px, 1.35vw, 27px);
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
p:last-of-type {
  margin-block: 3.1vw 4.5vw;
}
.stats,
.links {
  display: flex;
  gap: 3.3vw;
}
b {
  display: block;
  font: 500 clamp(30px, 2.5vw, 48px)/1.25 var(--font-sans);
  color: var(--deep);
}
.links {
  margin-top: 1.25vw;
  font-size: 15px;
  color: var(--deep);
}
@media (width<900px) {
  .about {
    display: flex;
    flex-direction: column;
    gap: 30px;
    padding-block: 46px 62px;
  }
  .portrait {
    width: 100%;
  }
  .photos {
    aspect-ratio: auto;
    height: clamp(300px, 47svh, 540px);
  }
  .photos img:not(.shore) {
    object-position: 50% 30%;
  }
  .bio {
    margin-top: 0;
    font-size: 17px;
    letter-spacing: -0.02em;
  }
  h2,
  p + p,
  .links {
    margin-block: 16px;
  }
  .stats,
  .links {
    gap: 30px;
  }
  .links {
    font-size: 13px;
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
</style>
