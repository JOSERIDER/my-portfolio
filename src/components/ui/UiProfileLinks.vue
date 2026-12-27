<script setup lang="ts">
import { linkedInUrl } from '@/data/portfolio'
import UiCvLink from './UiCvLink.vue'
</script>

<template>
  <component
    :is="linkedInUrl ? 'a' : 'span'"
    :href="linkedInUrl"
    :class="linkedInUrl ? 'hover:underline underline-offset-4' : 'opacity-80'"
    class="-my-2 py-2"
    :target="linkedInUrl ? '_blank' : undefined"
    :rel="linkedInUrl ? 'noopener' : undefined"
  >
    LinkedIn
    <span aria-hidden="true">↗</span>
  </component>
  <UiCvLink class="-my-2 py-2" />
</template>
