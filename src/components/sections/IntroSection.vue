<script setup lang="ts">
import { ref } from 'vue'
import PortraitRelief from './PortraitRelief.vue'
import MountainScene from '@/components/ui/MountainScene.vue'
import UiScrollScene from '@/components/ui/UiScrollScene.vue'
import UiProfileLinks from '@/components/ui/UiProfileLinks.vue'
import { experience, profile } from '@/data/portfolio'
import { ramp } from '@/utils/animation'

defineProps<{ day: number }>()
const companyCount = new Set(experience.filter((job) => !job.education).map((job) => job.company))
  .size
const offDuty = ref(false)

function previewPhoto(event: PointerEvent) {
  if (event.pointerType === 'mouse') offDuty.value = true
}

const zoomStart = 0.45
const zoomEnd = 0.58
const ascent = (progress: number) => ramp(progress, 0.7, 1)

function phraseStyle(progress: number) {
  const zoom = ramp(progress, zoomStart, zoomEnd)
  return {
    '--palette-progress': `${ramp(progress, 0.21, 0.43) * 104}%`,
    transform: `scale(${32 ** (zoom ** 1.6)})`,
    opacity: 1 - ramp(zoom, 0.68, 1),
  }
}

function coverStyle(progress: number) {
  const reveal = ramp(progress, 0.51, zoomEnd)
  return {
    opacity: reveal * (1 - ramp(ascent(progress), 0.12, 0.3)),
    transform: `scale(${1 - 0.12 * (1 - reveal) ** 2})`,
    visibility: reveal === 0 || ascent(progress) >= 0.3 ? 'hidden' : 'visible',
  } as const
}
</script>

<template>
  <div class="relative z-10 pointer-events-none">
    <span id="enfoque" class="absolute top-[28%]"></span>
    <span id="sobre-mi" class="absolute top-[51%]"></span>
    <UiScrollScene
      id="inicio"
      v-slot="{ progress, remaining }"
      tabindex="-1"
      :stops="[0, 0.4, 0.62, 0.62, 1]"
      height="var(--intro-height)"
      class="story"
    >
      <div
        class="absolute inset-0 overflow-hidden"
        :style="{ opacity: 1 - ramp(ascent(progress), 0.54, 0.64) }"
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
            <div>
              <p>{{ profile.role }}</p>
              <p>
                {{ profile.years }} years
                <span class="max-desk:sr-only">of experience</span>
                · Spain
              </p>
            </div>
            <div class="items-end" :class="{ 'pointer-events-auto': progress < 0.025 }">
              <UiProfileLinks />
            </div>
          </div>
          <div class="aura"></div>
        </div>
        <div
          class="absolute inset-0 bg-surface"
          :style="{ opacity: ramp(progress, 0.14, 0.21) }"
        ></div>
      </div>
      <div
        v-show="progress < zoomEnd"
        class="absolute inset-0 z-10 grid place-items-center px-gutter text-paper"
        :style="{ opacity: ramp(progress, 0.14, 0.21) }"
      >
        <div
          class="relative w-full max-w-[24em] font-display text-[min(9.8vw,5svh)] desk:text-[clamp(32px,4vw,64px)]"
        >
          <div
            class="caption absolute inset-x-0 bottom-full mb-5 flex justify-between font-mono text-light-blue desk:hidden"
            :style="{ opacity: 1 - ramp(progress, zoomStart, 0.48) }"
          >
            <span>My approach</span>
            My focus
          </div>
          <p
            class="approach-phrase text-center text-balance font-medium uppercase tracking-[-.035em] leading-[1.08]"
            :style="phraseStyle(progress)"
          >
            I build fast, accessible interfaces that feel natural on any screen.
          </p>
        </div>
      </div>
      <div
        class="about absolute inset-0 grid text-paper desk:grid-cols-2"
        :style="coverStyle(progress)"
        :class="{ 'pointer-events-auto': progress >= zoomEnd && progress <= 0.7 }"
        :inert="progress < zoomEnd || progress > 0.7"
      >
        <button
          type="button"
          class="relative overflow-hidden bg-black focus-visible:-outline-offset-4"
          aria-label="Show off-the-clock photo"
          :aria-pressed="offDuty"
          :style="{ '--desaturate': ascent(progress) * 5 }"
          @pointerenter="previewPhoto"
          @pointerleave="$event.pointerType === 'mouse' && (offDuty = false)"
          @click="offDuty = !offDuty"
        >
          <img
            src="../../assets/about-me/sobre-mi.webp"
            alt="Portrait of Jose Alvarez"
            class="portrait absolute inset-0 size-full object-cover object-[center_30%]"
          />
          <img
            src="../../assets/about-me/off-the-clock.webp"
            alt="Watching the sunset from a hillside lookout"
            class="outdoors absolute inset-0 size-full object-cover object-[40%_center]"
          />
          <span
            style="opacity: calc(1 - var(--desaturate) * 2)"
            class="caption absolute bottom-3 left-gutter flex items-center gap-2 rounded-full bg-charcoal/80 px-3 py-1.5 desk:bottom-8"
          >
            <span aria-hidden="true">⇄</span>
            {{ offDuty ? 'Off the clock' : 'On the clock' }}
          </span>
        </button>
        <div class="bio overflow-y-auto bg-ink px-gutter desk:border-l desk:border-paper/30">
          <div
            class="mx-auto max-w-[52ch] font-display"
            :style="{ opacity: 1 - ramp(ascent(progress), 0, 0.22) }"
          >
            <h2 class="heading">About me</h2>
            <p>
              I’m Jose Alvarez, a Frontend Engineer based in southern Spain with over five years of
              experience building digital products.
            </p>
            <p>
              I’ve led frontend development, built a dashboard from scratch and deployed it on AWS.
              I’ve also worked with designers to build a reusable component library. My main tools
              are Angular, Vue and TypeScript.
            </p>
            <p>
              Outside of work, you’ll probably find me running a new trail in the mountains. It’s
              where I switch off, challenge myself and recharge.
            </p>
            <dl class="flex gap-12 border-t border-paper/25 pt-[var(--gap)]">
              <div
                v-for="(value, label) in { Years: profile.years, Companies: companyCount }"
                :key="label"
                class="flex flex-col-reverse"
              >
                <dt class="caption font-mono text-light-blue">{{ label }}</dt>
                <dd class="text-[clamp(26px,4svh,42px)] font-medium leading-tight">{{ value }}</dd>
              </div>
            </dl>
            <div class="caption font-mono flex gap-7 text-icy-aqua">
              <UiProfileLinks />
            </div>
          </div>
        </div>
      </div>
      <PortraitRelief
        :progress="ascent(progress)"
        :remaining="progress > 0.86 ? remaining : 0"
        :prepare="progress >= zoomEnd && progress < 0.7"
      />
    </UiScrollScene>
  </div>
</template>

<style scoped>
.story {
  --intro-height: 600svh;
}
.about {
  grid-template-rows: minmax(0, 1fr);
}
.portrait {
  filter: grayscale(var(--desaturate));
}
.outdoors {
  opacity: calc(1 - var(--desaturate) * 2);
  mask: url('@/assets/about-me/contour.svg') center top / 100% 260% no-repeat;
  transition: mask-position 750ms var(--ease-out);
}
[aria-pressed='true'] .outdoors {
  mask-position: center bottom;
}
.bio {
  --gap: clamp(12px, 2svh, 24px);
  display: grid;
  align-items: safe center;
  padding-block: 4svh;
  font-size: clamp(15px, min(1.35vw, 2.4svh), 20px);
  line-height: 1.45;
}
.bio > div {
  display: grid;
  gap: var(--gap);
}
@media (width < 900px) {
  .about {
    grid-template-rows: minmax(0, 1fr) auto;
  }
  .bio {
    --gap: clamp(8px, 1.4svh, 16px);
    max-height: 72svh;
    padding-block: 2.5svh;
    font-size: clamp(14px, 1.85svh, 17px);
    line-height: 1.35;
  }
}
@media (width < 900px) and (height < 680px) {
  .portrait {
    object-fit: contain;
  }
}
@media (min-aspect-ratio: 3/2) and (height < 540px) {
  .about {
    grid-template-columns: 35% 65%;
    grid-template-rows: minmax(0, 1fr);
  }
  .bio {
    --gap: 8px;
    max-height: none;
    padding: 60px 3vw 12px;
    font-size: 14px;
    line-height: 1.3;
  }
  .bio > div {
    max-width: 68ch;
  }
  .bio h2 {
    font-size: 26px;
  }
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
    var(--color-surface) var(--fade-stop, 14%)
  );
  border-radius: 50% 50% 0 0/16% 10% 0 0;
  filter: blur(clamp(30px, 4vw, 75px));
}
.details > div {
  display: flex;
  flex-direction: column;
  line-height: 24px;
}
.details :deep(a:hover) {
  color: var(--color-icy-aqua);
}
@media (width<900px) {
  .story {
    --intro-height: 550svh;
  }
  .aura {
    inset: 112% -35% auto;
    filter: blur(38px);
    --fade-stop: 12%;
  }
}
</style>
