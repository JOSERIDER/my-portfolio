<script setup lang="ts">
import UiScrollScene from '@/components/ui/UiScrollScene.vue'
import { experience } from '@/data/portfolio'

const count = experience.length
const stops = experience.map((_, i) => i / Math.max(1, count - 1))

function activeStep(progress: number) {
  return Math.round(progress * (count - 1))
}
</script>

<template>
  <UiScrollScene
    id="proceso"
    v-slot="{ progress }"
    class="relative -mt-[100svh] bg-paper"
    :stops="stops"
    :height="100 + (count - 1) * 50 + 'svh'"
  >
    <div class="wrap h-full flex flex-col justify-center">
      <h2 class="heading mb-12">Experience</h2>
      <div
        aria-hidden="true"
        class="relative flex justify-between items-center mb-8 desk:ml-8 desk:mr-[calc(20%+0.4vw-2rem)]"
      >
        <div class="absolute inset-x-0 h-px bg-light-blue">
          <div
            class="h-full origin-left bg-accent"
            :style="{ transform: `scaleX(${progress})` }"
          ></div>
        </div>
        <span
          v-for="(_, i) in experience"
          :key="i"
          class="relative size-2 rounded-full transition-transform"
          :class="
            i === activeStep(progress)
              ? 'bg-powder-blush ring-1 ring-accent scale-150'
              : i < activeStep(progress)
                ? 'bg-accent'
                : 'bg-light-blue'
          "
        ></span>
      </div>
      <ol
        class="flex gap-[2vw] max-desk:w-max"
        :style="{ '--shift': -activeStep(progress) * 78 + 'vw' }"
      >
        <li
          v-for="(job, i) in experience"
          :key="job.company"
          class="w-[76vw] desk:flex-1 min-w-0 transition-opacity duration-500"
          :aria-current="activeStep(progress) === i ? 'step' : undefined"
          :class="activeStep(progress) === i ? 'opacity-100' : 'opacity-80'"
        >
          <img
            loading="lazy"
            decoding="async"
            :src="'/assets/img/proceso/' + job.image + '.png'"
            alt=""
            width="64"
            height="64"
            class="rounded-lg mb-4"
          />
          <span class="caption">{{ job.period }}</span>
          <h3 class="mt-2 font-display font-semibold text-xl leading-tight">{{ job.company }}</h3>
          <p class="mt-1 text-sm font-sans font-medium">{{ job.role }}</p>
          <p class="mt-3 text-sm font-sans">{{ job.description }}</p>
        </li>
      </ol>
    </div>
  </UiScrollScene>
</template>

<style scoped>
@media (width<900px) {
  ol {
    transform: translateX(var(--shift));
    transition: transform 0.32s var(--ease-out);
  }
}
</style>
