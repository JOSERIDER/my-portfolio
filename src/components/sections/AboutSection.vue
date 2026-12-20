<script setup lang="ts">
import { ref } from 'vue'
import { experience, profile } from '@/data/portfolio'
import UiProfileLinks from '@/components/ui/UiProfileLinks.vue'
import ChapterNav from '@/components/ui/ChapterNav.vue'
defineProps<{ mobile: boolean; lift: number; settle: number; leave: number }>()
const outdoors = ref(false)
const companyCount = new Set(experience.filter((e) => !e.education).map((e) => e.company)).size
</script>
<template>
  <section
    class="panel about"
    aria-label="About me"
    :style="{
      visibility: !lift || leave === 1 ? 'hidden' : 'visible',
      opacity: lift * (1 - leave ** 2),
    }"
  >
    <ChapterNav
      :style="{ opacity: settle }"
      label="03 Profile"
      href="#proceso"
      next="Experience ↓"
    />
    <button
      type="button"
      class="portrait"
      :style="{ translate: -leave * 36 + '% ' + (1 - lift) * 12 + 'svh' }"
      aria-label="Show off-the-clock photo"
      :aria-pressed="outdoors"
      @click="outdoors = !outdoors"
    >
      <img src="@/assets/about-me/sobre-mi.webp" alt="José Alvarez" />
      <img
        class="off"
        src="@/assets/about-me/off-the-clock.webp"
        alt="Watching the sunset from a hillside lookout"
      />
      <span class="micro">⇄&emsp; {{ outdoors ? 'Off the clock' : 'On the clock' }}</span>
    </button>
    <div
      class="bio"
      :style="{
        opacity: settle * (1 - leave),
        translate: '0 ' + (1 - settle) * 60 + 'px',
      }"
    >
      <h2>About me.</h2>
      <p>
        I’m José Alvarez, a frontend engineer based in southern Spain{{
          mobile ? '. I’ve spent' : ' with'
        }}
        over five years {{ mobile ? '' : 'of experience ' }}building digital products.
      </p>
      <p v-if="mobile">
        I’ve led frontend development, built a dashboard from scratch and worked with designers on a
        shared component library.
      </p>
      <p v-else>
        I’ve led frontend development, built a dashboard from scratch and deployed it on AWS. I’ve
        also worked with designers to build a reusable component library. My main tools are Angular,
        Vue and TypeScript.
      </p>
      <p>
        {{
          mobile
            ? 'Away from the keyboard, I run mountain trails. It’s where I switch off and recharge.'
            : 'Outside of work, you’ll probably find me running a new trail in the mountains. It’s where I switch off, challenge myself and recharge.'
        }}
      </p>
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
      <div class="micro flex gap-6 text-icy-aqua"><UiProfileLinks /></div>
    </div>
  </section>
</template>
<style scoped>
.about {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  background: var(--color-surface);
}
.about .chapter {
  left: 54.72%;
}
.portrait {
  position: relative;
  height: 100%;
  overflow: hidden;
}
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 30%;
}
.off {
  opacity: 0;
  object-position: 40% center;
  transition: opacity 0.55s;
}
[aria-pressed='true'] .off {
  opacity: 1;
}
.portrait span {
  position: absolute;
  bottom: 4%;
  left: var(--spacing-gutter);
  background: #20211fe6;
  padding: 10px 18px;
  border-radius: 24px;
}
.bio {
  margin: auto;
  padding: 88px 4.72vw 44px;
  max-width: 840px;
  display: grid;
  gap: clamp(12px, 1.9svh, 22px);
  font-size: clamp(16px, min(1.35vw, 2.3svh), 22px);
  line-height: 1.45;
  letter-spacing: -0.016em;
}
h2 {
  font-size: clamp(44px, 5vw, 80px);
  letter-spacing: -0.06em;
  line-height: 1;
  font-weight: 500;
}
.stats {
  border-top: 1px solid var(--rule);
  padding-top: 16px;
  color: var(--color-light-blue);
  display: flex;
  gap: 50px;
}
b {
  display: block;
  font: 500 36px var(--font-sans);
  color: var(--color-paper);
}
@media (width<900px) {
  .about {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    padding-top: 67px;
  }
  .about .chapter {
    left: var(--spacing-gutter);
  }
  .portrait {
    height: clamp(235px, min(44svh, 100svh - 485px), 480px);
    flex: none;
  }
  .bio {
    margin: 0 auto;
    padding: 18px var(--spacing-gutter);
    gap: clamp(8px, 1.4svh, 15px);
    font-size: 16px;
    line-height: 1.36;
  }
  .stats {
    padding-top: 10px;
    gap: 24px;
  }
  b {
    display: inline;
    font: inherit;
  }
}
@media (width<900px) and (height<790px) {
  .portrait {
    height: 36svh;
  }
  .bio {
    padding-block: 12px;
    gap: 8px;
    font-size: 15px;
    line-height: 1.28;
  }
  h2 {
    font-size: 36px;
  }
}
</style>
