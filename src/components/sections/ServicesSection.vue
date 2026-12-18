<script setup lang="ts">
import UiScrollScene from '@/components/ui/UiScrollScene.vue'
import UiActionPill from '@/components/ui/UiActionPill.vue'
import { numberLabel } from '@/utils/formatting'
import { ramp } from '@/utils/animation'

const services = [
  {
    name: 'UI development',
    image: 'ugc',
    body: 'I build responsive pages and web apps, connect them to your API and handle loading, empty and error states.',
  },
  {
    name: 'Frontend reviews',
    image: 'filmmaking',
    body: 'I trace slow interactions, test keyboard navigation and review component code. You get a list of fixes ranked by their impact on users.',
  },
]

function serviceTransform(progress: number, index: number) {
  const start = index * 0.44
  const entrance = ramp(progress, start, start + 0.38)
  const exit = index === 0 ? ramp(progress, 0.49, 0.9) : 0
  return `translateY(${(1 - entrance - exit) * 100}svh)`
}
</script>

<template>
  <UiScrollScene id="servicios" v-slot="{ progress }" :stops="[0.4, 0.85]" height="285svh">
    <div class="absolute inset-0 grid place-items-center">
      <h2 class="heading text-[min(19vw,24svh)] desk:text-[min(15vw,24svh)] tracking-[-.055em]">
        Services
      </h2>
    </div>
    <div
      v-for="(service, i) in services"
      :key="service.name"
      class="absolute inset-0 grid place-items-center px-gutter pointer-events-none"
      :style="{ transform: serviceTransform(progress, i) }"
    >
      <article
        class="glass pointer-events-auto grid grid-cols-1 desk:grid-cols-2 w-full max-w-[720px] p-3 bg-icy-aqua/75"
      >
        <img
          loading="lazy"
          decoding="async"
          :src="'/assets/img/' + service.image + '.webp'"
          alt=""
          class="rounded-2xl object-cover w-full h-[28svh] desk:h-auto desk:aspect-square"
        />
        <div class="p-4 desk:p-6 flex flex-col items-start">
          <span class="caption opacity-60">{{ numberLabel(i) }}</span>
          <h3 class="heading text-3xl mt-4 mb-3">{{ service.name }}</h3>
          <p class="font-display mb-6">{{ service.body }}</p>
          <UiActionPill class="mt-auto" href="#contacto">Get in touch</UiActionPill>
        </div>
      </article>
    </div>
  </UiScrollScene>
</template>
