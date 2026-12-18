<script setup lang="ts">
import UiScrollScene from '@/components/ui/UiScrollScene.vue'
import UiSocialLinks from '@/components/ui/UiSocialLinks.vue'
import { ramp } from '@/utils/animation'

const phrase = 'I build fast, accessible interfaces that feel natural on any screen.'.split(' ')

const reveal = (progress: number) => ramp(progress, 0.44, 0.55)
const doors = (progress: number) => ramp(progress, 0.72, 0.95)

function thumbnailStyle(progress: number) {
  const scale = ramp(progress, 0.405, 0.44)
  return { width: `${scale * 1.6}em`, marginRight: `${scale * 0.22}em` }
}

function wordOpacity(progress: number, index: number) {
  const start = 0.21 + index * 0.008
  return 0.15 + 0.85 * ramp(progress, start, start + 0.03)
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
            '--travel': ramp(progress, 0, 0.145),
            '--mist': ramp(progress, 0.055, 0.2),
          }"
        >
          <img
            class="clouds absolute inset-0 size-full object-cover"
            src="../../assets/hero/portada-nubes.webp"
            fetchpriority="high"
            alt=""
          />
          <h1
            class="name absolute inset-x-0 text-center whitespace-nowrap font-display font-medium"
          >
            Jose Alvarez
          </h1>
          <img
            class="peaks absolute left-1/2 max-w-none"
            src="../../assets/hero/portada-montanas-overlay.webp"
            fetchpriority="high"
            alt="Rocky mountain peaks rising through mist"
          />
          <div
            class="details caption absolute inset-x-gutter flex justify-between text-[10.5px] desk:text-[12px]"
            :style="{ opacity: 1 - ramp(progress, 0, 0.025) }"
            :inert="progress >= 0.025"
          >
            <div class="flex w-full justify-between gap-2 desk:w-auto desk:flex-col">
              <p>Frontend Developer</p>
              <UiSocialLinks compact :class="{ 'pointer-events-auto': progress < 0.025 }" />
            </div>
            <div class="hidden desk:flex flex-col gap-2 text-right">
              <p>Portfolio 2026</p>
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
              class="font-display font-medium uppercase text-[min(9.8vw,5svh)] desk:text-[clamp(22px,2.5vw,38px)] tracking-[-.035em] leading-[1.08]"
            >
              <img
                src="../../assets/about-me/sobre-mi.webp"
                alt=""
                class="inline-block h-[.92em] object-[center_32%] rounded-md object-cover align-baseline"
                :style="thumbnailStyle(progress)"
              />
              <span
                v-for="(word, i) in phrase"
                :key="i"
                :style="{ opacity: wordOpacity(progress, i) }"
              >
                {{ word + ' ' }}
              </span>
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
.landscape {
  --title-size: min(18.1vw, 42svh);
  --title-center: max(26svh, 70px + var(--title-size) * 0.4);
}
.clouds {
  transform: scale(1.08) translateY(calc(-3% * var(--travel)));
}
.name {
  top: var(--title-center);
  font-size: var(--title-size);
  line-height: 1;
  letter-spacing: -0.045em;
  transform: translateY(calc(-50% + 44svh * var(--travel)));
}
.peaks {
  width: max(100%, 120svh);
  top: calc(var(--title-center) + var(--title-size) * 0.4 + max(2svh, 8svh - 5vw));
  transform-origin: 50% 32.5%;
  transform: translate(-50%, calc(-32.5% - 14svh * var(--travel)))
    scale(calc(1 + 0.23 * var(--travel)));
}
.details {
  transform: translateY(calc(24svh * var(--travel)));
  top: calc(var(--title-center) + var(--title-size) * 0.44 + 2svh);
}
.aura {
  transform: translateY(calc(-120svh * var(--mist)));
  position: absolute;
  inset: 76% -7% auto;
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
    inset: 72% -35% auto;
    filter: blur(38px);
    --fade-stop: 12%;
  }
}
</style>
