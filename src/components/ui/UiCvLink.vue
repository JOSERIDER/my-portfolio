<script setup lang="ts">
import { cvUrl } from '@/data/portfolio'
</script>

<template>
  <component
    :is="cvUrl ? 'a' : 'span'"
    :href="cvUrl"
    :download="cvUrl ? '' : undefined"
    :class="cvUrl ? 'hover:underline underline-offset-4' : 'opacity-70'"
  >
    <slot>Download CV</slot>
    {{ ' ' }}
    <span aria-hidden="true">↓</span>
  </component>
</template>
