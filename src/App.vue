<script setup lang="ts">
import { useTemplateRef } from 'vue'
import OpeningSequence from '@/components/sections/OpeningSequence.vue'
import ProcessSection from '@/components/sections/ProcessSection.vue'
import ProjectsSection from '@/components/sections/ProjectsSection.vue'
import WaveCrossing from '@/components/sections/WaveCrossing.vue'
import SiteMenu from '@/components/layout/SiteMenu.vue'
import SplashScreen from '@/components/layout/SplashScreen.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import { experience } from '@/data/portfolio'
import { useParallax } from '@/composables/useParallax'
import { useSectionWindow } from '@/composables/useSectionWindow'

const menu = useTemplateRef('menu')
useParallax()
useSectionWindow()
</script>
<template>
  <SplashScreen />
  <a
    href="#main"
    class="fixed -translate-y-[200%] focus:translate-y-0 top-2 z-50 floating rounded-full p-3"
  >
    Skip to content
  </a>
  <SiteMenu ref="menu" />
  <main id="main" tabindex="-1">
    <OpeningSequence @overview="menu?.showOverview()" />
    <WaveCrossing />
    <div class="ocean-journey">
      <ProcessSection v-if="experience.length" id="proceso" />
      <ProjectsSection id="proyectos" />
    </div>
  </main>
  <SiteFooter id="contacto" />
</template>
