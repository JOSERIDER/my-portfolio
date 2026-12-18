<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import MountainScene from '@/components/ui/MountainScene.vue'
import ContactSection from '@/components/sections/ContactSection.vue'
import { legalLinks } from '@/data/portfolio'
import UiSocialLinks from '@/components/ui/UiSocialLinks.vue'
import { useSummitLoop } from '@/composables/useSummitLoop'

const { returning, restart } = useSummitLoop(useTemplateRef<HTMLElement>('scene'))
const emit = defineEmits<{ night: [] }>()
watch(returning, (active) => {
  if (active) emit('night')
})

function showContact(event: FocusEvent) {
  const footer = event.currentTarget as HTMLElement
  if (footer.getBoundingClientRect().top > 1) footer.scrollIntoView({ behavior: 'instant' })
}
</script>

<template>
  <footer
    id="contacto"
    class="summit relative z-20 text-paper"
    :class="{ returning }"
    @focusin="showContact"
  >
    <div ref="scene" class="scene">
      <div class="backdrop absolute inset-0">
        <MountainScene phase="sunset" :returning="returning" />
      </div>
      <div
        class="clouds absolute inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      ></div>
      <div class="content wrap relative flex flex-col">
        <div class="flex flex-1 items-center">
          <ContactSection />
        </div>
        <div class="bar caption flex flex-wrap items-center gap-x-6 gap-y-3">
          <span>© 2026</span>
          <UiSocialLinks compact />
          <a v-for="link in legalLinks" :key="link.label" :href="link.url">{{ link.label }}</a>
          <nav class="ml-auto flex gap-5">
            <a href="#proceso">Experience</a>
            <a href="#habilidades">Skills</a>
            <a href="#inicio" @click.exact.prevent="restart">Back to top ↑</a>
          </nav>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.scene {
  position: relative;
  isolation: isolate;
}
.content {
  min-height: 100svh;
  padding-block: clamp(68px, 9svh, 104px) 24px;
  opacity: var(--letter, 1);
  pointer-events: none;
}
.content :deep(.contact),
.bar {
  pointer-events: var(--hit, auto);
}
.bar {
  margin-top: 22px;
  font-size: 11px;
  border-top: 1px solid #ffffff38;
  padding-top: 18px;
}
a:hover {
  color: var(--color-powder-blush);
}
.backdrop,
.clouds {
  translate: 0 var(--pin, 0px);
}
.backdrop {
  opacity: var(--sunset, 1);
  pointer-events: none;
}
.backdrop :deep(.node) {
  pointer-events: var(--hit, auto);
}
.clouds {
  opacity: var(--mist, 0);
  background: #90aabc;
}
.clouds::before,
.clouds::after {
  content: '';
  position: absolute;
  inset: -25%;
  background: url('@/assets/hero/portada-nubes.webp') center/cover;
  mix-blend-mode: soft-light;
  transform: translateX(calc((var(--arrival, 1) - 0.55) * 40%))
    scale(calc(1 + var(--arrival, 1) * 0.7));
}
.clouds::after {
  transform: rotate(180deg) translateX(calc((var(--arrival, 1) - 0.55) * 65%));
  opacity: 0.8;
}

@media (width<800px) {
  .content {
    padding-block: 72px 18px;
  }
  .bar {
    margin-top: 12px;
    padding-top: 12px;
    font-size: 10px;
  }
}
.returning {
  z-index: 60;
  min-height: 100svh;
}
.returning .scene {
  position: fixed;
  inset: 0;
  pointer-events: none;
}
.returning .backdrop {
  translate: none;
  opacity: 1;
}
.returning .content,
.returning .clouds {
  opacity: 0;
  transition: opacity 0.7s;
}
</style>
