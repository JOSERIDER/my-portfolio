<script setup lang="ts">
import { socials, email } from '@/data/portfolio'

defineProps<{ compact?: boolean }>()

const links = email ? [...socials, { name: email, url: `mailto:${email}`, icon: '✉' }] : socials
</script>

<template>
  <div
    class="flex flex-wrap"
    :class="compact ? 'gap-3 desk:gap-[18px]' : 'gap-2 font-sans text-[13px]'"
  >
    <a
      v-for="link in compact ? socials : links"
      :key="link.name"
      :href="link.url"
      target="_blank"
      rel="noopener"
      class="group transition-colors"
      :class="
        compact
          ? 'hover:text-accent'
          : 'rounded-full border border-paper/20 px-4 py-2 hover:bg-icy-aqua hover:text-ink'
      "
    >
      <span v-if="!compact" aria-hidden="true">{{ link.icon }}</span>
      <span>{{ link.name }}</span>
      <span
        v-if="compact"
        class="ml-[.62em] inline-block transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      >
        ↗
      </span>
    </a>
  </div>
</template>
