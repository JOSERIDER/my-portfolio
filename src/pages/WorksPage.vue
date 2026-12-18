<script setup lang="ts">
import { ref, computed } from 'vue'
import { videos } from '@/data/videos'
import { numberLabel } from '@/utils/formatting'
import UiVideoPlayer from '@/components/ui/UiVideoPlayer.vue'
import UiActionPill from '@/components/ui/UiActionPill.vue'

const categories = ['All', 'UGC', 'Filmmaking', ...new Set(videos.map((v) => v.category))]
const requestedCategory = new URLSearchParams(location.search).get('cat')
const category = ref(categories.find((name) => name === requestedCategory) ?? 'All')
const selectedIndex = ref(0)

const filteredVideos = computed(() =>
  videos.filter(
    (video) =>
      category.value === 'All' ||
      video.format === category.value ||
      video.category === category.value,
  ),
)
const currentVideo = computed(() => filteredVideos.value[selectedIndex.value])

function changeCategory(direction: -1 | 1) {
  const count = categories.length
  const nextIndex = (categories.indexOf(category.value) + direction + count) % count
  category.value = categories[nextIndex] ?? 'All'
  selectedIndex.value = 0
}
</script>

<template>
  <main class="wrap py-8">
    <header class="flex justify-between mb-10">
      <h1 class="heading">Gallery</h1>
      <UiActionPill href="/#mejores-videos">Back</UiActionPill>
    </header>
    <div class="grid desk:grid-cols-[3fr_2fr] gap-10">
      <div class="h-[45svh] desk:h-[72svh] flex justify-center">
        <div
          v-if="currentVideo"
          :class="
            currentVideo.vertical
              ? 'aspect-[9/16] max-w-full'
              : 'w-full aspect-video self-center max-h-full'
          "
        >
          <UiVideoPlayer :key="currentVideo.url" :video="currentVideo" />
        </div>
      </div>
      <div>
        <template v-if="currentVideo">
          <h2 class="heading text-3xl">{{ currentVideo.brand }}</h2>
          <p class="font-display text-xl mt-3">{{ currentVideo.title }}</p>
          <p class="caption my-4">{{ currentVideo.format }} / {{ currentVideo.category }}</p>
        </template>
        <p v-else>No videos available.</p>
        <div class="flex justify-between border-y border-ink/15 py-3">
          <button aria-label="Previous" @click="changeCategory(-1)">←</button>
          <select
            v-model="category"
            aria-label="Sector"
            class="caption"
            @change="selectedIndex = 0"
          >
            <option v-for="c in categories" :key="c">{{ c }}</option>
          </select>
          <button aria-label="Next" @click="changeCategory(1)">→</button>
        </div>
        <div class="max-h-[52svh] overflow-auto">
          <button
            v-for="(video, i) in filteredVideos"
            :key="video.url"
            class="caption flex gap-4 items-center w-full py-3 border-b border-ink/10 hover:bg-ink/5"
            :class="{ 'font-bold': i === selectedIndex }"
            @click="selectedIndex = i"
          >
            {{ numberLabel(i) }}
            <video
              preload="metadata"
              muted
              playsinline
              :src="video.url"
              aria-hidden="true"
              class="rounded-md w-14 h-9 object-cover"
            />
            {{ video.brand }}
            <span class="ml-auto">{{ video.duration }}</span>
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
