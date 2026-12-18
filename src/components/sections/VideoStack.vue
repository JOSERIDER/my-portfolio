<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { featuredVideos } from '@/data/videos'
import { useVideoGallery } from '@/composables/useVideoGallery'
import UiVideoPlayer from '@/components/ui/UiVideoPlayer.vue'
import UiActionPill from '@/components/ui/UiActionPill.vue'

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const { selectedVideo, selectedIndex, move, isOpen, resetGallery } = useVideoGallery(featuredVideos)

function openGallery() {
  dialog.value?.showModal()
  isOpen.value = true
}

const stack = featuredVideos.map((video, index) => {
  const rotation = [0, -3, 4, -5, 2, -2][index] ?? 0
  const offset = [0, -5, 6, -8, 8, 2][index] ?? 0

  return {
    video,
    style: {
      zIndex: featuredVideos.length - index,
      transform: `rotate(${rotation}deg) translateX(${offset}%)`,
      '--offset': `${(index % 2 ? -1 : 1) * index * 3}%`,
    },
  }
})
</script>

<template>
  <section id="mejores-videos" class="relative h-svh -mt-[100svh] bg-paper">
    <div class="absolute inset-x-0 bottom-0 h-[240svh] pointer-events-none">
      <div class="sticky top-0 h-svh grid place-content-center text-center">
        <h2 class="heading leading-[1.05] mb-12">
          Gallery
          <br />
          <span class="text-blue-slate">demo</span>
        </h2>
        <button
          class="group relative isolate w-[min(68vw,49svh,480px)] aspect-video pointer-events-auto"
          aria-label="Open gallery"
          @click="openGallery"
        >
          <video
            v-for="{ video, style } in stack"
            :key="video.url"
            preload="metadata"
            muted
            playsinline
            :src="video.url"
            aria-hidden="true"
            class="absolute inset-0 size-full object-cover rounded-2xl shadow-xl transition-transform duration-700 ease-out group-hover:[translate:var(--offset)_0]"
            :style="style"
          />
        </button>
        <p class="caption mt-12 text-blue-slate">Tap to watch</p>
        <UiActionPill href="/trabajos" class="mx-auto mt-4 pointer-events-auto">
          View gallery
        </UiActionPill>
      </div>
    </div>
    <dialog
      ref="dialog"
      aria-label="Gallery demo"
      class="fixed m-auto size-full max-w-none max-h-none bg-paper open:grid place-content-center gap-6 text-center"
      @keydown.left="move(-1)"
      @keydown.right="move(1)"
      @close="resetGallery"
    >
      <button
        class="absolute right-gutter top-5 text-3xl"
        aria-label="Close"
        @click="dialog?.close()"
      >
        ×
      </button>
      <div class="flex items-center justify-center gap-4">
        <button
          v-for="(video, index) in featuredVideos"
          :key="video.url"
          class="max-desk:hidden nth-[n+4]:order-2"
          :class="index === selectedIndex ? 'hidden' : ''"
          @click="selectedIndex = index"
        >
          <video
            preload="metadata"
            muted
            playsinline
            class="w-[9vw] aspect-[3/4] rounded-xl object-cover hover:scale-105 transition"
            :src="video.url"
            :aria-label="video.brand"
          />
        </button>
        <div
          class="order-1 w-[min(90vw,64svh)] desk:w-[40vw] mx-auto"
          :class="selectedVideo.vertical ? 'h-[64svh] max-w-[36svh]' : 'aspect-video'"
        >
          <UiVideoPlayer v-if="isOpen" :key="selectedVideo.url" :video="selectedVideo" />
        </div>
      </div>
      <div class="flex items-center justify-center gap-8">
        <button aria-label="Previous" @click="move(-1)">←</button>
        <div class="caption">
          {{ selectedVideo.format }} · {{ selectedVideo.category }}
          <h3 class="font-display text-2xl">{{ selectedVideo.brand }}</h3>
          <span class="font-display normal-case text-base">{{ selectedVideo.title }}</span>
        </div>
        <button aria-label="Next" @click="move(1)">→</button>
      </div>
    </dialog>
  </section>
</template>

<style>
html:has(dialog[open]) {
  overflow: hidden;
}
</style>
