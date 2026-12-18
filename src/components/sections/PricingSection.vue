<script setup lang="ts">
import { ref, computed } from 'vue'
import { plans, type PricingPlan } from '@/data/pricing'
import { pricingVideos } from '@/data/videos'
import { ramp } from '@/utils/animation'
import UiScrollScene from '@/components/ui/UiScrollScene.vue'
import UiTabGroup from '@/components/ui/UiTabGroup.vue'
import UiActionPill from '@/components/ui/UiActionPill.vue'

const emit = defineEmits<{ quote: [plan: PricingPlan] }>()
const selectedPlanIndex = ref(0)
const plan = computed(() => plans[selectedPlanIndex.value] ?? plans[0])

function posterSize(progress: number) {
  const expansion = ramp(progress, 0, 0.54)
  return {
    width: `${17 + 84 * expansion}vw`,
    height: `${33 + 68 * expansion}svh`,
  }
}
</script>

<template>
  <div class="relative">
    <span id="tarifas" class="absolute top-[48%]"></span>
    <UiScrollScene v-slot="{ progress }" :stops="[0, 0.8]" height="275svh">
      <div class="absolute inset-0 grid place-items-center">
        <div class="heading absolute flex justify-center items-center text-[5vw] gap-[22vw]">
          <span>Packages</span>
          <span class="text-blue-slate">Scope</span>
        </div>
        <div
          class="relative [contain:strict] overflow-hidden rounded-xl"
          :style="posterSize(progress)"
        >
          <video
            v-for="(video, index) in pricingVideos"
            :key="video.id"
            preload="metadata"
            muted
            playsinline
            :src="video.url"
            aria-hidden="true"
            class="absolute inset-0 size-full object-cover transition-opacity duration-300"
            :class="progress < index * 0.145 ? 'opacity-0' : 'opacity-100'"
          />
          <div
            class="absolute inset-0 bg-ink/85"
            :style="{ opacity: ramp(progress, 0.4, 0.6) }"
          ></div>
        </div>
        <div
          class="absolute inset-0 grid place-items-center px-gutter text-paper overflow-auto"
          :style="{ transform: 'translateY(' + (1 - ramp(progress, 0.46, 0.74)) * 100 + '%)' }"
          :inert="progress < 0.52"
        >
          <div class="w-full max-w-[870px] py-12">
            <h2 class="heading mb-10">Packages</h2>
            <UiTabGroup v-model="selectedPlanIndex" :labels="plans">
              <div class="grid desk:grid-cols-2 gap-6">
                <div>
                  <p class="caption">Pricing</p>
                  <p class="heading my-5 text-3xl">Custom quote</p>
                  <UiActionPill href="#contacto" @click="emit('quote', plan)">
                    Request a quote
                  </UiActionPill>
                </div>
                <div class="caption">
                  <p class="mb-4 opacity-70">Included</p>
                  <ul>
                    <li
                      v-for="item in plan.items"
                      :key="item"
                      class="py-2 border-t border-paper/25"
                    >
                      {{ item }}
                    </li>
                  </ul>
                </div>
              </div>
            </UiTabGroup>
          </div>
        </div>
      </div>
    </UiScrollScene>
  </div>
</template>
