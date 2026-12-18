<script setup lang="ts">
import { ref, useTemplateRef, onMounted } from 'vue'
import { inject } from '@vercel/analytics'
import { useExpedition } from '@/composables/useExpedition'
import SiteMenu from '@/components/layout/SiteMenu.vue'
import IntroSection from '@/components/sections/IntroSection.vue'
import ProcessSection from '@/components/sections/ProcessSection.vue'
import SkillsSection from '@/components/sections/SkillsSection.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'

const approach = useExpedition(useTemplateRef<HTMLElement>('main'))
const day = ref(0)
const entrance = !location.hash

onMounted(() => {
  inject()
})
</script>

<template>
  <a href="#main" class="fixed -top-20 focus:top-2 z-50 floating rounded-full p-3">
    Skip to content
  </a>
  <SiteMenu />
  <main
    id="main"
    ref="main"
    tabindex="-1"
    :class="{ reveal: entrance }"
    class="relative z-10 bg-surface"
  >
    <IntroSection :day="day" />
    <ProcessSection />
    <SkillsSection :approach="approach" />
  </main>
  <SiteFooter @night="day++" />
</template>

<style>
@media (prefers-reduced-motion: no-preference) {
  .reveal {
    animation: expand 1.3s 0.15s cubic-bezier(0.76, 0, 0.24, 1) backwards;
  }
  body:has(.reveal) #app > header,
  body:has(.reveal) footer {
    animation: arrive 0.5s 1.4s var(--ease-out) backwards;
  }
}
@keyframes expand {
  from {
    clip-path: inset(14px calc(50% - 120px) calc(100% - 54px) round 20px);
  }
  to {
    clip-path: inset(0 round 0);
  }
}
@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
}
</style>

<style src="./assets/mountain-transition.css"></style>
