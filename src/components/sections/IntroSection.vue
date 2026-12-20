<script setup lang="ts">
import { ref } from 'vue'
import SiteMenu from '@/components/layout/SiteMenu.vue'
import SkyParticles from '@/components/ui/SkyParticles.vue'
import MountainScene from '@/components/ui/MountainScene.vue'
import { profile } from '@/data/portfolio'
import { numberLabel } from '@/utils/formatting'
import { ramp } from '@/utils/animation'
defineProps<{ mobile: boolean; travel: number }>()
const notes = [
  { label: 'Profile', copy: profile.role + '\n& trail runner' },
  { label: 'Experience', copy: profile.years + ' years building\nweb interfaces' },
  { label: 'Toolkit', copy: 'Angular, Vue\n& TypeScript' },
  { label: 'Off the clock', copy: 'Running trails in\nsouthern Spain' },
]
const note = ref(0)
const next = () => (note.value = (note.value + 1) % notes.length)
</script>
<template>
  <section class="panel home" aria-label="Home">
    <SkyParticles repel />
    <SiteMenu :opacity="1 - ramp(travel, 0.08, 0.54)" />
    <h1
      aria-label="Jose Alvarez"
      :class="{ lit: mobile && note > 0 }"
      :style="{ translate: '0 ' + travel * 24 + 'svh' }"
    >
      <button type="button" aria-label="Cycle field notes" @click="next">
        Jose
        <br />
        Alvarez
      </button>
    </h1>
    <MountainScene
      hero
      :mobile="mobile"
      :fragment="travel > 0.1 ? -1 : note - 1"
      :travel="travel"
    />
    <div class="zones" aria-hidden="true" @pointerleave="!mobile && (note = 0)">
      <div
        v-for="i in 3"
        :key="i"
        @pointerenter="$event.pointerType === 'mouse' && !mobile && (note = i)"
        @click="mobile ? next() : (note = i)"
      ></div>
    </div>
    <div class="overlay" :style="{ opacity: 1 - ramp(travel, 0.08, 0.54) }">
      <button type="button" class="field" aria-label="Next field note" @click="next">
        <span class="micro">{{ numberLabel(note) }}&emsp; /&emsp; {{ notes[note]?.label }}</span>
        <span :key="note" class="copy" aria-live="polite">{{ notes[note]?.copy }}</span>
        <span v-if="mobile" class="micro">Tap the ridges&emsp;↗</span>
      </button>
      <div class="foot">
        <button type="button" class="explore max-desk:hidden" @click="next">
          Explore the ridges
          <span class="micro block mt-2">Hover to read field notes</span>
        </button>
        <a href="#enfoque" class="micro flex items-center gap-4">
          Scroll to explore
          <span>↓</span>
        </a>
        <span class="micro desk:hidden">{{ profile.location }}</span>
      </div>
    </div>
  </section>
</template>
<style scoped>
.home {
  overflow: clip;
  isolation: isolate;
}
h1 {
  position: absolute;
  top: 14.2%;
  left: 3.33%;
  font-size: min(11.53vw, 18.45svh);
  font-weight: 500;
  line-height: 0.87;
  letter-spacing: -0.07em;
  cursor: pointer;
  transition: color 0.32s;
  color: transparent;
}
h1 button {
  background: var(--signature);
  background-clip: text;
  outline-color: var(--color-paper);
  display: block;
  text-align: left;
  letter-spacing: inherit;
  line-height: inherit;
}
.zones {
  position: absolute;
  inset: 45% 0 15%;
  display: flex;
}
.zones div {
  flex: 1;
}
.field,
.foot {
  position: absolute;
  text-align: left;
}
.field {
  left: 67.36%;
  top: 17.77%;
}
.field .micro {
  display: block;
  color: #d5d6d1;
}
.copy {
  display: block;
  font-size: min(2.5vw, 4svh);
  letter-spacing: -0.03em;
  line-height: 1.05;
  white-space: pre-line;
  margin-top: 16px;
  animation: settle 0.42s var(--ease-out);
}
.foot {
  bottom: 6%;
  inset-inline: var(--spacing-gutter);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.explore {
  font-size: clamp(22px, 2vw, 29px);
  line-height: 1.1;
  letter-spacing: -0.04em;
  text-align: left;
}
.foot a span {
  font: 34px var(--font-sans);
}
@media (width<900px) {
  h1 {
    top: 15.16%;
    left: 4.1%;
    font-size: min(29.48vw, 14.4svh);
    letter-spacing: -0.075em;
    line-height: 0.89;
  }
  .field {
    top: 75%;
    left: var(--spacing-gutter);
  }
  .field .micro:first-child {
    color: var(--color-icy-aqua);
  }
  .copy {
    font-size: clamp(25px, 3.7svh, 32px);
    margin: 10px 0 14px;
  }
  .field .micro:last-child,
  .foot .micro {
    font-size: clamp(9px, 2.7vw, 11px);
  }
  .foot {
    bottom: 0;
    height: 7.7%;
    border-top: 1px solid var(--rule);
  }
  .foot a {
    gap: 6px;
    min-height: 44px;
  }
  .foot a span {
    font-size: 16px;
  }
  .zones {
    inset: 40% 0 26%;
  }
}
</style>
