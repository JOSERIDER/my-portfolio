<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { numberLabel } from '@/utils/formatting'
import { sections } from '@/data/portfolio'
import UiActionPill from '@/components/ui/UiActionPill.vue'
import UiCvLink from '@/components/ui/UiCvLink.vue'
import QuickOverview from './QuickOverview.vue'

const overview = ref<InstanceType<typeof QuickOverview>>()
const open = ref(false)
const trigger = ref<HTMLButtonElement>()
const active = ref('inicio')
const reversedSections = [...sections].reverse()

function track() {
  active.value =
    reversedSections.find(
      ({ id }) =>
        (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <=
        innerHeight * 0.35,
    )?.id ?? 'inicio'
}

async function close() {
  open.value = false
  await nextTick()
  trigger.value?.focus({ preventScroll: true })
}

async function showOverview() {
  await close()
  overview.value?.show()
}

function handleFocusOut(event: FocusEvent) {
  const header = event.currentTarget
  if (
    header instanceof HTMLElement &&
    event.relatedTarget instanceof Node &&
    !header.contains(event.relatedTarget)
  ) {
    open.value = false
  }
}

watch(open, (isOpen, _, onCleanup) => {
  if (!isOpen) return
  track()
  window.addEventListener('scroll', track, { passive: true })
  window.addEventListener('resize', track)
  onCleanup(() => {
    window.removeEventListener('scroll', track)
    window.removeEventListener('resize', track)
  })
})
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-40" @click="close"></div>
  <header
    class="fixed top-[14px] left-1/2 -translate-x-1/2 flex items-start gap-[9px] z-50"
    @keydown.esc="close"
    @focusout="handleFocusOut"
  >
    <nav
      aria-label="Sections"
      class="floating bg-charcoal text-paper overflow-hidden rounded-[20px] transition-[width,height] duration-500 ease-out"
      :class="open ? 'w-[min(300px,92vw)] h-[min(419px,90svh)]' : 'w-[100px] h-10'"
    >
      <button
        ref="trigger"
        type="button"
        class="flex w-full items-center justify-between h-10 pl-[18px] pr-4 text-[15px] font-sans tracking-[-.01em]"
        aria-controls="links"
        :aria-expanded="open"
        @click="open = !open"
      >
        <span v-if="open" class="caption font-mono flex justify-between w-full text-light-blue">
          Sections
          <span>Close</span>
        </span>
        <template v-else>
          Menu
          <svg class="size-4 text-powder-blush -rotate-90" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="3" fill="currentColor" />
            <circle
              class="progress"
              cx="8"
              cy="8"
              r="6.5"
              stroke="currentColor"
              fill="none"
              pathLength="1"
              stroke-dasharray="1"
              stroke-dashoffset="1"
            />
          </svg>
        </template>
      </button>
      <div v-show="open" id="links" class="px-3 overflow-y-auto h-[calc(100%-40px)] pb-3">
        <a
          v-for="({ id, label }, i) in sections"
          :key="id"
          :href="'#' + id"
          :aria-current="active === id ? 'location' : undefined"
          class="flex items-center rounded-xl h-[45px] px-2 font-sans text-[17px] tracking-tight font-medium hover:font-bold last-of-type:bg-paper/10"
          @click="open = false"
        >
          <span class="text-light-blue text-xs font-mono w-10">{{ numberLabel(i) }}</span>
          {{ label }}
          <span class="ml-auto text-xs" aria-hidden="true">
            {{ active === id ? '●' : '' }}
          </span>
        </a>
        <div class="mt-2 border-t border-paper/20 pt-2 caption">
          <button
            type="button"
            aria-haspopup="dialog"
            class="flex w-full items-center justify-between h-10 px-2 hover:text-icy-aqua"
            @click="showOverview"
          >
            Quick overview
            <span aria-hidden="true">↗</span>
          </button>
          <UiCvLink class="flex items-center justify-between h-10 px-2" />
        </div>
      </div>
    </nav>
    <UiActionPill
      href="#contacto"
      class="max-desk:hidden w-[123px] justify-between bg-charcoal text-paper hover:text-charcoal [&>span]:bg-powder-blush [&>span]:text-charcoal"
      @click="open = false"
    >
      Contact
    </UiActionPill>
  </header>
  <QuickOverview ref="overview" />
</template>

<style scoped>
@supports (animation-timeline: scroll()) {
  .progress {
    animation: complete linear both;
    animation-timeline: scroll(root);
  }
}
@keyframes complete {
  to {
    stroke-dashoffset: 0;
  }
}
</style>
