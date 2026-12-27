<script setup lang="ts">
import type { ColorStop } from '@/utils/contour'

// Colors of an exported contour. The id and the direction arrive as attributes.
defineProps<{ stops: ColorStop[] }>()
</script>
<template>
  <linearGradient>
    <stop
      v-for="stop in stops"
      :key="stop.offset"
      :offset="stop.offset"
      :stop-color="stop.color"
      :stop-opacity="stop.opacity"
    />
  </linearGradient>
</template>
