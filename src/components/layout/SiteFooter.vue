<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import MountainScene from '@/components/ui/MountainScene.vue'
import { legalLinks } from '@/data/portfolio'
import UiSocialLinks from '@/components/ui/UiSocialLinks.vue'
import { useSummitLoop } from '@/composables/useSummitLoop'

const { returning, restart } = useSummitLoop(useTemplateRef<HTMLElement>('scene'))
const emit = defineEmits<{ night: [] }>()
watch(returning, (active) => {
  if (active) emit('night')
})
</script>

<template>
  <footer class="summit sticky bottom-0 text-paper" :class="{ returning }">
    <div ref="scene" class="scene overflow-hidden">
      <MountainScene phase="sunset" :returning="returning" />
      <div class="copy absolute left-gutter">
        <h2 class="font-display font-medium">
          Every summit
          <br />
          is a new beginning.
        </h2>
        <a href="#contacto" class="caption inline-flex items-center gap-3 mt-4">
          Let's build what's next
          <span class="text-powder-blush text-xl">↗</span>
        </a>
      </div>
      <div
        class="bar absolute inset-x-gutter bottom-6 caption flex flex-wrap items-center gap-x-6 gap-y-3"
      >
        <span>© 2026 Jose Alvarez</span>
        <UiSocialLinks compact />
        <a v-for="link in legalLinks" :key="link.label" :href="link.url">{{ link.label }}</a>
        <nav class="ml-auto flex gap-5">
          <a href="#proceso">Experience</a>
          <a href="#contacto">Contact</a>
          <a href="#inicio" @click.exact.prevent="restart">Back to top ↑</a>
        </nav>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.summit,
.scene {
  height: max(560px, 100dvh);
}
.scene {
  position: relative;
  background: var(--color-surface);
  isolation: isolate;
}
.copy {
  top: 13%;
}
h2 {
  font-size: min(5.3vw, 8vh);
  line-height: 0.96;
  letter-spacing: -0.05em;
}
.bar {
  font-size: 11px;
  border-top: 1px solid #ffffff38;
  padding-top: 20px;
}
a:hover {
  color: var(--color-powder-blush);
}
@media (width<700px) {
  h2 {
    font-size: min(10vw, 44px);
  }
  .bar nav {
    width: 100%;
    justify-content: space-between;
  }
}
@media (max-height: 650px) {
  .copy {
    top: 12%;
  }
  h2 {
    font-size: min(8vw, 36px);
  }
  .copy a {
    margin-top: 4px;
  }
  .bar {
    bottom: 12px;
    padding-top: 10px;
  }
}
.returning {
  z-index: 60;
}
.returning .scene {
  position: fixed;
  inset: 0;
  pointer-events: none;
}
.returning .copy,
.returning .bar {
  opacity: 0;
  transition: opacity 0.7s;
}
</style>
