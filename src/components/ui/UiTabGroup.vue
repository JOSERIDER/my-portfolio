<script setup lang="ts">
import { useId, nextTick, useTemplateRef } from 'vue'

defineProps<{ labels: readonly { name: string; short: string }[] }>()
const active = defineModel<number>({ required: true })
const id = useId()
const buttons = useTemplateRef<HTMLButtonElement[]>('buttons')

async function selectAdjacentTab(direction: -1 | 1) {
  const count = buttons.value?.length
  if (!count) return

  const nextIndex = (active.value + direction + count) % count
  active.value = nextIndex
  await nextTick()
  buttons.value?.find((button) => button.id === id + nextIndex)?.focus()
}
</script>

<template>
  <div
    role="tablist"
    aria-label="Packages"
    class="flex"
    @keydown.left.prevent="selectAdjacentTab(-1)"
    @keydown.right.prevent="selectAdjacentTab(1)"
  >
    <button
      v-for="(label, i) in labels"
      :id="id + i"
      :key="label.name"
      ref="buttons"
      role="tab"
      :aria-selected="active === i"
      :aria-controls="id"
      :tabindex="active === i ? 0 : -1"
      class="flex-auto caption py-4 rounded-t-2xl hover:bg-icy-aqua/5 aria-selected:bg-icy-aqua/10 backdrop-blur-md"
      @click="active = i"
    >
      <span class="max-desk:hidden">{{ label.name }}</span>
      <span class="desk:hidden">{{ label.short }}</span>
    </button>
  </div>
  <div
    :id="id"
    role="tabpanel"
    :aria-labelledby="id + active"
    class="rounded-b-3xl bg-icy-aqua/10 backdrop-blur-md p-6 desk:p-12"
  >
    <slot />
  </div>
</template>
