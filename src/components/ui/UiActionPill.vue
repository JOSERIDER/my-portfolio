<script setup lang="ts">
defineProps<{ href?: string }>()
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    :href="href"
    class="floating group inline-flex items-center gap-3 h-10 rounded-full pl-[17px] pr-[5px] font-sans text-sm font-medium tracking-[-.01em] transition-colors duration-500 hover:bg-vanilla-cream"
  >
    <slot />
    <span class="grid size-[30px] place-items-center rounded-full bg-paper overflow-hidden">
      <svg
        aria-hidden="true"
        class="size-4 group-hover:animate-[slide_.45s_ease-out]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  </component>
</template>

<style>
@keyframes slide {
  48% {
    transform: translateX(150%);
  }
  49% {
    transform: translateX(-150%);
  }
}
</style>
