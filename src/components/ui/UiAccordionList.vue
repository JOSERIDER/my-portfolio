<script setup lang="ts">
import { ref, useId } from 'vue'
import { numberLabel } from '@/utils/formatting'

interface AccordionItem {
  question: string
  category: string
  answer: string
}

defineProps<{ items: readonly AccordionItem[] }>()

const id = useId()
const current = ref(-1)
</script>

<template>
  <article
    v-for="({ question, category, answer }, i) in items"
    :key="question"
    class="border-t last:border-b border-ink/10"
  >
    <h3>
      <button
        class="grid w-full grid-cols-[12%_1fr_auto] desk:grid-cols-[43%_39%_18%] text-left items-center min-h-[54px] py-3 uppercase text-[13px] hover:text-accent"
        :aria-expanded="current === i"
        :aria-controls="id + i"
        @click="current = current === i ? -1 : i"
      >
        <span class="caption opacity-50 pl-2">{{ numberLabel(i) }}</span>
        {{ question }}
        <span class="caption opacity-60 max-desk:hidden">{{ category }}</span>
        <span class="desk:hidden">{{ current === i ? '−' : '+' }}</span>
      </button>
    </h3>
    <div
      :id="id + i"
      class="grid transition-[grid-template-rows] duration-500 ease-out"
      :class="current === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
      :aria-hidden="current !== i"
    >
      <p class="overflow-hidden ml-[12%] desk:ml-[43%] max-w-[50ch] font-display">
        <span class="block pb-6">{{ answer }}</span>
      </p>
    </div>
  </article>
</template>
