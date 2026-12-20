<script setup lang="ts">
import { computed, ref, onUnmounted, useTemplateRef, watch, nextTick } from 'vue'
import { useScrollProgress } from '@/composables/useScrollProgress'
import { sections, experience } from '@/data/portfolio'

const scene = useTemplateRef<HTMLElement>('scene'),
  stage = useTemplateRef<HTMLElement>('stage')
function media(query: string) {
  const m = matchMedia(query),
    matches = ref(m.matches)
  const update = () => (matches.value = m.matches)
  m.addEventListener('change', update)
  onUnmounted(() => m.removeEventListener('change', update))
  return matches
}
const mobile = media('(width < 900px)')
const pinned = media(
  '(prefers-reduced-motion: no-preference) and (min-height: 680px) and (min-width: 900px), (prefers-reduced-motion: no-preference) and (min-height: 650px) and (min-width: 360px) and (max-width: 899px)',
)
// Distances in viewport heights. Rest between transitions so text stays still.
const years = experience.map((_, i) => 3.2 + (experience.length - 1 - i) * 0.56)
const openingEnd = 4.35
const offset = openingEnd - 1.35
const duration = 10 + offset
const starts = [0, openingEnd * 0.375, openingEnd, 3 + offset, 7.65 + offset, duration]
const { progress, stopIndex, scrollToStop } = useScrollProgress(
  scene,
  stage,
  years.map((v) => (v + offset) / duration),
)
const distance = computed(() => progress.value * duration)
const opening = computed(() => Math.min(1, distance.value / openingEnd))
// Keep the later transitions relative to the original profile stop.
const position = computed(() => distance.value - offset)
const chapter = computed(() => {
  if (opening.value < 0.16) return 0
  if (opening.value < 0.94) return 1
  if (position.value < 2.52) return 2
  if (position.value < 7.02) return 3
  return position.value < 9.44 ? 4 : 5
})

watch(pinned, async () => {
  const id = pinned.value
    ? sections
        .filter(
          (s) =>
            (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) <=
            innerHeight * 0.45,
        )
        .at(-1)?.id
    : sections[chapter.value]?.id
  await nextTick()
  if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
})
</script>
<template>
  <div
    ref="scene"
    class="story"
    :class="{ pinned }"
    :style="{ height: pinned ? (duration + 1) * 100 + 'svh' : undefined }"
  >
    <template v-if="pinned">
      <span
        v-for="(s, i) in sections"
        :id="s.id"
        :key="s.id"
        tabindex="-1"
        class="anchor"
        :style="{ top: starts[i]! * 100 + 'svh' }"
      ></span>
    </template>
    <div ref="stage" class="stage">
      <slot
        :opening="opening"
        :position="position"
        :chapter="chapter"
        :mobile="mobile"
        :pinned="pinned"
        :stop-index="stopIndex"
        :scroll-to-stop="scrollToStop"
      />
    </div>
  </div>
</template>
<style scoped>
.story {
  position: relative;
}
.pinned .stage {
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: clip;
  isolation: isolate;
}
.anchor {
  position: absolute;
  left: 0;
  outline: none;
}
</style>
