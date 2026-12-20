<script setup lang="ts">
import ContactSection from '@/components/sections/ContactSection.vue'
import SkyParticles from '@/components/ui/SkyParticles.vue'
import MountainScene from '@/components/ui/MountainScene.vue'
import ChapterNav from '@/components/ui/ChapterNav.vue'
import UiSocialLinks from '@/components/ui/UiSocialLinks.vue'
import { legalLinks } from '@/data/portfolio'
defineProps<{ mobile: boolean; pinned: boolean }>()
</script>
<template>
  <footer class="panel summit">
    <MountainScene v-if="!pinned" :mobile="mobile" :phase="2" />
    <SkyParticles />
    <ChapterNav
      label="06 Contact"
      :href="mobile ? '#inicio' : '#sobre-mi'"
      :next="mobile ? 'Back to top ↑' : 'About ↑'"
    />
    <ContactSection :mobile="mobile" />
    <div class="bar micro">
      <span>© 2026 José Alvarez</span>
      <UiSocialLinks compact />
      <a v-for="link in legalLinks" :key="link.label" :href="link.url">{{ link.label }}</a>
      <nav class="ml-auto flex gap-6">
        <a v-if="!mobile" href="#sobre-mi">About</a>
        <a v-if="!mobile" href="#proceso">Experience</a>
        <a v-if="!mobile" href="#habilidades">Skills</a>
        <a href="#inicio">Back to top ↑</a>
      </nav>
    </div>
  </footer>
</template>
<style scoped>
.summit {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.summit :deep(.stars) {
  top: 7%;
  height: 48%;
  mask: linear-gradient(to bottom, black, transparent 17%, transparent 71%, black);
}
.bar {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 24px;
  padding: 18px var(--spacing-gutter);
  min-height: 9.33%;
  background: #1a1b19;
  border-top: 1px solid var(--rule);
}
@media (width<900px) {
  .summit :deep(.stars) {
    top: 8%;
    height: 9%;
    mask: none;
  }
  .bar {
    min-height: 6.75%;
    gap: 8px 14px;
    font-size: 10px;
  }
}
</style>
