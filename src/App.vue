<script setup lang="ts">
import { ref } from 'vue'
import UiScrollScene from '@/components/ui/UiScrollScene.vue'
import IntroSection from '@/components/sections/IntroSection.vue'
import ApproachSection from '@/components/sections/ApproachSection.vue'
import AboutSection from '@/components/sections/AboutSection.vue'
import ProcessSection from '@/components/sections/ProcessSection.vue'
import SkillsSection from '@/components/sections/SkillsSection.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import MountainScene from '@/components/ui/MountainScene.vue'
import { ramp, smooth } from '@/utils/animation'

const active = ref(-1)
// Follow the selected ridge without moving job text or controls outside the viewport.
function camera(p: number, mobile: boolean) {
  const progress = ramp(p, 3.2, 6)
  const scale = 1 + (mobile ? 0.035 : 0.09) * Math.sin(progress * Math.PI)
  return { transformOrigin: progress * 100 + '% 70%', transform: 'scale(' + scale + ')' }
}
// The slope crosses the lower portrait before the markers settle into place.
function arrival(p: number) {
  const approach = ramp(p, 1.65, 2.58)
  const crest = Math.sin(Math.PI * ramp(p, 1.95, 2.95)) ** 2
  return { translate: '0 ' + (1 - approach) * 65 + '%', crest }
}
const phase = (p: number) => ramp(p, 6.35, 7.65) + ramp(p, 8.65, 10)
function panel(p: number, start: number, end: number) {
  const enter = ramp(p, start - 0.48, start),
    exit = ramp(p, end, end + 0.38)
  return {
    opacity: enter - exit,
    visibility: enter === exit ? 'hidden' : 'visible',
    translate: '0 ' + (1 - enter - exit) * 6 + 'svh',
  } as const
}
</script>
<template>
  <a href="#main" class="fixed -top-20 focus:top-2 z-50 floating rounded-full p-3">
    Skip to content
  </a>
  <main id="main" tabindex="-1">
    <UiScrollScene
      v-slot="{ position: p, opening, chapter, mobile, pinned, stopIndex, scrollToStop }"
    >
      <IntroSection
        :id="pinned ? undefined : 'inicio'"
        :mobile="mobile"
        :travel="pinned ? ramp(opening, 0, 0.25) : 0"
        :inert="pinned && chapter !== 0"
        :style="{ visibility: pinned && opening >= 0.25 ? 'hidden' : 'visible' }"
      />
      <ApproachSection
        :id="pinned ? undefined : 'enfoque'"
        :mobile="mobile"
        :inert="pinned && chapter !== 1"
        :reveal="pinned ? ramp(opening, 0.085, 0.25) : 1"
        :zoom="pinned ? ramp(opening, 0.5, 0.89) : 0"
      />
      <AboutSection
        :id="pinned ? undefined : 'sobre-mi'"
        :mobile="mobile"
        :inert="pinned && chapter !== 2"
        :lift="pinned ? smooth(ramp(opening, 0.83, 0.97)) : 1"
        :settle="pinned ? smooth(ramp(opening, 0.86, 1)) : 1"
        :leave="pinned ? ramp(p, 1.85, 2.54) : 0"
      />
      <MountainScene
        v-if="pinned && p > 1.65"
        :mobile="mobile"
        :phase="phase(p)"
        :climb="1 - ramp(p, 3.2, 6)"
        :active="active"
        :crest="arrival(p).crest"
        :style="{ ...camera(p, mobile), translate: arrival(p).translate }"
      />
      <ProcessSection
        :id="pinned ? undefined : 'proceso'"
        :mobile="mobile"
        :pinned="pinned"
        :selected="stopIndex"
        :camera="pinned ? camera(p, mobile) : {}"
        :inert="pinned && chapter !== 3"
        :style="pinned ? panel(p, 2.99, 6.48) : {}"
        @select="scrollToStop"
      />
      <SkillsSection
        :id="pinned ? undefined : 'habilidades'"
        v-model="active"
        :mobile="mobile"
        :pinned="pinned"
        :inert="pinned && chapter !== 4"
        :style="pinned ? panel(p, 7.56, 8.83) : {}"
      />
      <SiteFooter
        :id="pinned ? undefined : 'contacto'"
        :mobile="mobile"
        :pinned="pinned"
        :inert="pinned && chapter !== 5"
        :style="pinned ? panel(p, 9.99, 11) : {}"
      />
    </UiScrollScene>
  </main>
</template>
