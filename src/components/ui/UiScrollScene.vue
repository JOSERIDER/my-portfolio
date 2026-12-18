<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useScrollProgress } from '@/composables/useScrollProgress'

const props = defineProps<{ height: string; stops: readonly number[] }>()
const scene = useTemplateRef<HTMLElement>('scene')
const stage = useTemplateRef<HTMLElement>('stage')
const progress = useScrollProgress(scene, stage, props.stops)
</script>

<template>
  <section ref="scene" :style="{ height }">
    <div ref="stage" class="sticky top-0 h-svh overflow-clip"><slot :progress="progress" /></div>
  </section>
</template>
