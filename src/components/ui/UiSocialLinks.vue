<script setup lang="ts">
import { socials } from '@/data/portfolio'
</script>

<template>
  <div class="flex flex-wrap gap-3 desk:gap-[18px]">
    <a
      v-for="link in socials"
      :key="link.name"
      :href="link.url"
      target="_blank"
      rel="noopener"
      class="group transition-colors hover:text-accent"
    >
      <span>{{ link.name }}</span>
      <span
        aria-hidden="true"
        class="ml-[.62em] inline-block transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      >
        ↗
      </span>
    </a>
  </div>
</template>
