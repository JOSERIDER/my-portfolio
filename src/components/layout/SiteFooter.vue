<script setup lang="ts">
import { legalLinks } from '@/data/portfolio'
import UiSocialLinks from '@/components/ui/UiSocialLinks.vue'
</script>

<template>
  <footer class="sticky bottom-0 bg-ink text-paper">
    <div class="wrap flex flex-col justify-between min-h-[88svh] pt-[10svh] pb-7 gap-10">
      <div class="flex flex-wrap justify-between items-center gap-6">
        <p class="font-display text-[clamp(25px,2.2vw,40px)] tracking-tight">
          Lets build something bigger
        </p>
        <UiSocialLinks />
      </div>
      <a
        class="font-display text-[min(14vw,200px)] font-extrabold tracking-[-.09em] leading-none text-center"
        href="#inicio"
      >
        <span>Jose Alvarez</span>
        <span class="text-powder-blush">.</span>
      </a>
      <div class="caption text-[11px] flex flex-wrap gap-5 text-light-blue">
        <span>© 2026 Jose Alvarez · Frontend Developer</span>
        <a v-for="link in legalLinks" :key="link.label" :href="link.url">{{ link.label }}</a>
        <nav class="desk:ml-auto flex gap-4">
          <a href="#proceso">Experience</a>
          <a href="#contacto">Contact</a>
        </nav>
      </div>
    </div>
  </footer>
</template>
