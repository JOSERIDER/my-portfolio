<script setup lang="ts">
import { ref } from 'vue'
import type { Video } from '@/data/videos'

defineProps<{ video: Video }>()
const playing = ref(false)
</script>

<template>
  <video
    v-if="playing"
    :key="video.url"
    :src="video.url"
    autoplay
    playsinline
    controls
    class="w-full h-full rounded-2xl bg-ink"
  />
  <button
    v-else
    class="relative size-full"
    :aria-label="'Play ' + video.brand"
    @click="playing = true"
  >
    <span class="floating absolute inset-0 m-auto size-14 grid place-items-center rounded-full">
      ▶
    </span>
  </button>
</template>
