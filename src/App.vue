<script setup lang="ts">
import OpeningSequence from '@/components/sections/OpeningSequence.vue'
import ProcessSection from '@/components/sections/ProcessSection.vue'
import ProjectsSection from '@/components/sections/ProjectsSection.vue'
import WaveCrossing from '@/components/sections/WaveCrossing.vue'
import SplashScreen from '@/components/layout/SplashScreen.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import { useParallax } from '@/composables/useParallax'

useParallax()
</script>
<template>
  <SplashScreen />
  <a
    href="#main"
    class="fixed -translate-y-[200%] focus:translate-y-0 top-2 z-50 floating rounded-full p-3"
  >
    Skip to content
  </a>
  <main id="main" tabindex="-1">
    <OpeningSequence />
    <WaveCrossing />
    <div class="ocean-journey">
      <ProcessSection id="proceso" />
      <ProjectsSection id="proyectos" />
    </div>
  </main>
  <SiteFooter id="contacto" />
</template>
