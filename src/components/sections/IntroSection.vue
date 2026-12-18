<script setup lang="ts">
import MountainScene from '@/components/ui/MountainScene.vue'
import UiScrollScene from '@/components/ui/UiScrollScene.vue'
import UiSocialLinks from '@/components/ui/UiSocialLinks.vue'
import { ramp } from '@/utils/animation'

defineProps<{ day: number }>()
const reveal = (progress: number) => ramp(progress, 0.44, 0.55)
const doors = (progress: number) => ramp(progress, 0.72, 0.95)

function thumbnailStyle(progress: number) {
  const scale = ramp(progress, 0.405, 0.44)
  return { width: `${scale * 1.6}em`, marginRight: `${scale * 0.22}em` }
}

function coverStyle(progress: number) {
  const remaining = 1 - reveal(progress)
  return {
    clipPath: `inset(${remaining * 47}% round ${remaining * 50}px)`,
    transformOrigin: 'left center',
    transform: `translate(${-31 * remaining}vw, ${-5 * remaining}svh)`,
    visibility: progress <= 0.44 || progress >= 0.95 ? 'hidden' : 'visible',
  } as const
}
</script>

<template>
  <div class="relative z-10 pointer-events-none">
    <span id="enfoque" class="absolute top-[30%]"></span>
    <span id="sobre-mi" class="absolute top-[49%]"></span>
    <UiScrollScene
      id="inicio"
      v-slot="{ progress }"
      tabindex="-1"
      :stops="[0, 0.4, 0.62, 0.62, 1]"
      height="var(--intro-height)"
      class="story"
    >
      <div
        class="absolute inset-0 overflow-hidden"
        :style="{ opacity: 1 - ramp(progress, 0.69, 0.8) }"
      >
        <div
          class="landscape absolute inset-0"
          :style="{
            '--mist': ramp(progress, 0.055, 0.2),
          }"
        >
          <MountainScene :key="day" phase="sunrise" :travel="ramp(progress, 0, 0.145)" />
          <div
            class="details text-paper caption absolute inset-x-gutter flex justify-between text-[10.5px] desk:text-[12px]"
            :style="{ opacity: 1 - ramp(progress, 0, 0.025) }"
            :inert="progress >= 0.025"
          >
            <div class="flex gap-2 flex-col">
              <p>Frontend Developer</p>
              <UiSocialLinks compact :class="{ 'pointer-events-auto': progress < 0.025 }" />
            </div>
            <div class="flex flex-col gap-2 text-right">
              <p class="hidden desk:block">Portfolio 2026</p>
              <p>
                Scroll
                <span class="inline-block scroll-hint">↓</span>
              </p>
            </div>
          </div>
          <div class="aura"></div>
        </div>
        <div
          class="absolute inset-0 grid place-items-center bg-charcoal px-gutter text-paper"
          :style="{ opacity: ramp(progress, 0.14, 0.21) }"
        >
          <div class="max-w-[1060px]" :style="{ opacity: 1 - reveal(progress) }">
            <div class="caption mb-5 flex justify-between text-light-blue desk:hidden">
              <span>My approach</span>
              My focus
            </div>
            <p
              class="approach-phrase font-display font-medium uppercase text-[min(9.8vw,5svh)] desk:text-[clamp(22px,2.5vw,38px)] tracking-[-.035em] leading-[1.08]"
              :style="{ '--palette-progress': `${ramp(progress, 0.21, 0.44) * 104}%` }"
            >
              <img
                src="../../assets/about-me/sobre-mi.webp"
                alt=""
                class="inline-block h-[.92em] object-[center_32%] rounded-md object-cover align-baseline"
                :style="thumbnailStyle(progress)"
              />
              I build fast, accessible interfaces that feel natural on any screen.
            </p>
          </div>
        </div>
      </div>
      <div class="absolute inset-0 flex [perspective:1600px]" :style="coverStyle(progress)">
        <div
          v-for="side in [-1, 1]"
          :key="side"
          class="relative w-1/2 overflow-hidden desk:bg-ink first:origin-left origin-right"
          :style="{ transform: 'rotateY(' + -side * doors(progress) * 95 + 'deg)' }"
        >
          <img
            src="../../assets/about-me/sobre-mi.webp"
            :alt="side === -1 ? 'Portrait of Jose Alvarez' : ''"
            class="absolute h-full w-[100vw] max-w-none object-cover object-[center_25%] desk:w-full desk:object-[center_30%]"
            :class="{ 'right-0 desk:hidden': side === 1 }"
          />
          <div
            v-if="side === 1"
            class="absolute inset-0 bg-ink/80 border-l-2 border-paper max-desk:hidden"
          ></div>
        </div>
        <div
          class="absolute inset-0 flex items-end desk:items-center desk:justify-end text-paper max-desk:bg-linear-to-t max-desk:from-ink max-desk:via-ink/70 max-desk:via-35%"
          :style="{ opacity: 1 - ramp(progress, 0.7, 0.76) }"
        >
          <div
            class="p-gutter desk:w-1/2 desk:p-[5vw] pb-12"
            :class="{ 'pointer-events-auto': progress > 0.52 && progress < 0.74 }"
            :inert="progress < 0.52 || progress > 0.74"
          >
            <h2 class="heading mb-5">About me</h2>
            <div class="font-display text-[clamp(15px,1.15vw,19px)] max-w-[46ch] space-y-4 mb-8">
              <p>
                I’m Jose Alvarez, a frontend developer with 5 years of experience building websites
                and web apps. I turn designs into reusable components that work across screen sizes.
              </p>
              <p>
                I pay close attention to the details people notice when something goes wrong, from a
                form that loses their input to a menu they can’t reach with a keyboard.
              </p>
            </div>
            <UiSocialLinks />
          </div>
        </div>
      </div>
    </UiScrollScene>
  </div>
</template>

<style scoped>
.story {
  --intro-height: 525svh;
}
.approach-phrase {
  --palette-edge: var(--palette-progress);
  background-image:
    linear-gradient(
      90deg,
      transparent calc(var(--palette-edge) - 4%),
      color-mix(in srgb, var(--color-charcoal) 85%, var(--color-paper)) var(--palette-edge)
    ),
    linear-gradient(
      90deg,
      var(--color-powder-blush),
      var(--color-vanilla-cream),
      var(--color-icy-aqua),
      var(--color-light-blue),
      color-mix(in srgb, var(--color-blue-slate) 65%, var(--color-paper)),
      color-mix(in srgb, var(--color-charcoal) 42%, var(--color-paper))
    );
  background-clip: text;
  color: transparent;
}
@media (prefers-reduced-motion: reduce) {
  .approach-phrase {
    --palette-edge: 104%;
  }
}
.details {
  bottom: 4%;
  border-top: 1px solid #ffffff38;
  padding-top: 20px;
}
.aura {
  transform: translateY(calc(-156svh * var(--mist)));
  position: absolute;
  inset: 112% -7% auto;
  height: 180%;
  background: linear-gradient(
    var(--color-powder-blush),
    var(--color-charcoal) var(--fade-stop, 14%)
  );
  border-radius: 50% 50% 0 0/16% 10% 0 0;
  filter: blur(clamp(30px, 4vw, 75px));
}
.scroll-hint {
  animation: nudge 2.2s ease-in-out infinite;
}
@keyframes nudge {
  0%,
  100% {
    transform: translateY(-1px);
  }
  50% {
    transform: translateY(3px);
  }
}
@media (width<900px) {
  .story {
    --intro-height: 475svh;
  }
  .aura {
    inset: 112% -35% auto;
    filter: blur(38px);
    --fade-stop: 12%;
  }
}
</style>
