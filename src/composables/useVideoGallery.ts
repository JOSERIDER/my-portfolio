import { computed, ref } from 'vue'
import type { Video } from '@/data/videos'

export function useVideoGallery(videos: readonly [Video, ...Video[]]) {
  const isOpen = ref(false)
  const selectedIndex = ref(0)
  const selectedVideo = computed(() => videos[selectedIndex.value] ?? videos[0])

  function move(direction: -1 | 1) {
    selectedIndex.value = (selectedIndex.value + direction + videos.length) % videos.length
  }

  function resetGallery() {
    isOpen.value = false
    selectedIndex.value = 0
  }

  return { isOpen, selectedIndex, selectedVideo, move, resetGallery }
}
