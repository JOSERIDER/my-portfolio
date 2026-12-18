<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useScrollProgress } from '@/composables/useScrollProgress'

const props = defineProps<{ height: string; stops: readonly number[] }>()
const scene = useTemplateRef<HTMLElement>('scene')
const stage = useTemplateRef<HTMLElement>('stage')
const { progress, stopIndex, scrollToStop } = useScrollProgress(scene, stage, props.stops)
</script>

<template>
  <section ref="scene" :style="{ height }">
    <div ref="stage" class="sticky top-0 h-svh overflow-clip">
      <slot :progress="progress" :stop-index="stopIndex" :scroll-to-stop="scrollToStop" />
    </div>
  </section>
</template>
