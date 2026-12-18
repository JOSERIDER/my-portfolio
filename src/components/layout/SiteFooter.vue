<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { legalLinks } from '@/data/portfolio'
import UiSocialLinks from '@/components/ui/UiSocialLinks.vue'
import { useSummitLoop } from '@/composables/useSummitLoop'

const { returning, restart } = useSummitLoop(useTemplateRef<HTMLElement>('scene'))
const commits = [
  [7, 86, 'initial commit'],
  [27, 57, 'checkout -b explore'],
  [46, 22, 'merge experience'],
  [64, 56, 'HEAD → main'],
  [90, 9, 'next commit?'],
] as const
</script>

<template>
  <footer class="summit sticky bottom-0 text-paper" :class="{ returning }">
    <div ref="scene" class="scene overflow-hidden">
      <div class="sky absolute inset-0"></div>
      <div class="stars absolute inset-0" aria-hidden="true">
        <i
          v-for="i in 78"
          :key="i"
          :style="{
            left: ((i * 73.17) % 100) + '%',
            top: ((i * i * 1.713) % 52) + '%',
            opacity: ((i % 7) + 1) / 9,
          }"
        ></i>
      </div>
      <div class="sun"></div>
      <div class="signature font-display" aria-hidden="true">Jose Alvarez</div>
      <img
        v-for="layer in ['far', 'near', 'east']"
        :key="layer"
        class="ridge max-w-none"
        :class="layer"
        src="../../assets/hero/portada-montanas-overlay.webp"
        alt=""
      />
      <svg class="runner" viewBox="0 0 30 38" aria-hidden="true">
        <circle cx="20" cy="5" r="3.3" fill="currentColor" />
        <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
          <path stroke-width="6" d="M17 11L12 21" />
          <path stroke-width="2.6" d="M16 10L9 11 4 17 M17 11L21 17 27 13" />
          <path stroke-width="3.5" d="M12 21L8 29 2 26 M13 21L22 24 19 34 23 35" />
        </g>
      </svg>
      <div class="shade absolute inset-0"></div>
      <div class="copy absolute left-gutter">
        <h2 class="font-display font-medium">
          Every summit
          <br />
          is a new beginning.
        </h2>
        <a href="#contacto" class="caption inline-flex items-center gap-3 mt-4">
          Let's build what's next
          <span class="text-powder-blush text-xl">↗</span>
        </a>
      </div>
      <div class="trail absolute">
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" class="size-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" stroke-linecap="round">
            <path
              d="M70 86 Q100 84 127 77 T166 73 L197 71 216 64 243 62 270 57 Q302 46 334 47 L367 39 395 38 408 31 435 30 460 22 Q483 24 492 32 L515 35 544 46 570 46 Q601 56 640 56 L671 52 684 44 719 42 752 32 774 34 804 28 812 22 845 21 866 13 900 9"
            />
            <path
              d="M270 57 Q300 54 327 63 T395 64 L437 68 467 64 498 67 525 60 578 63 640 56"
              opacity=".7"
            />
          </g>
        </svg>
        <component
          :is="i === commits.length - 1 ? 'a' : 'span'"
          v-for="([x, y, label], i) in commits"
          :key="label"
          :href="i === commits.length - 1 ? '#contacto' : undefined"
          class="node"
          :style="{ left: x + '%', top: y + '%' }"
          tabindex="0"
          :aria-label="label"
        >
          <span class="tag">{{ label }}</span>
        </component>
      </div>
      <div
        class="bar absolute inset-x-gutter bottom-6 caption flex flex-wrap items-center gap-x-6 gap-y-3"
      >
        <span>© 2026 Jose Alvarez</span>
        <UiSocialLinks compact />
        <a v-for="link in legalLinks" :key="link.label" :href="link.url">{{ link.label }}</a>
        <nav class="ml-auto flex gap-5">
          <a href="#proceso">Experience</a>
          <a href="#contacto">Contact</a>
          <a href="#inicio" @click.exact.prevent="restart">Back to top ↑</a>
        </nav>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.summit,
.scene {
  height: max(560px, 100dvh);
}
.scene {
  position: relative;
  background: #101b2c;
  isolation: isolate;
}
.sky {
  background:
    linear-gradient(#0b192e 0%, #24344ac9 26%, #b0727266 47%, #ffb490 63%),
    url('@/assets/hero/portada-nubes.webp') center/cover;
}
.stars i {
  position: absolute;
  width: 2px;
  height: 2px;
  background: white;
  border-radius: 50%;
}
.sun {
  position: absolute;
  top: 24%;
  left: 77%;
  width: min(10vw, 15vh);
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(#ffdfb6, var(--color-powder-blush));
  box-shadow: 0 0 8vw #ff977eb3;
}
.copy {
  top: 13%;
}
h2 {
  font-size: min(5.3vw, 8vh);
  line-height: 0.96;
  letter-spacing: -0.05em;
}
.signature {
  position: absolute;
  top: 47%;
  width: 100%;
  text-align: center;
  transform: translateY(-50%);
  white-space: nowrap;
  letter-spacing: -0.055em;
  font-size: min(17vw, 30vh);
  font-weight: 550;
  line-height: 1;
  color: #fff4e7;
}
.ridge {
  position: absolute;
  left: 50%;
  width: max(100%, 95vh);
  height: 94%;

  transform: translateX(-50%);
}
.far {
  top: 16%;
  width: max(146%, 140vh);
  left: 71%;
  filter: sepia(0.25) brightness(0.8) contrast(0.66);
}
.near {
  top: 14%;
  filter: brightness(0.65) contrast(1.15);
}
.runner {
  position: absolute;
  left: calc(50% - max(5.5vw, 5.225vh));
  bottom: 55%;
  height: clamp(20px, 3.8vh, 48px);
  transform: translateX(-60%);
  color: #141b29;
}
.east {
  left: 96%;
  top: 26%;
  filter: brightness(0.5) contrast(1.15);
}
.shade {
  background: linear-gradient(transparent 46%, #14253c4a 55%, #111f35b5 70%, #091424 94%);
}
.trail {
  inset: 60% 0 15%;
  color: var(--color-powder-blush);
  filter: drop-shadow(0 1px 3px #10192b);
}
path {
  vector-effect: non-scaling-stroke;
  stroke-width: 1.75;
}
.node {
  position: absolute;
  width: 44px;
  height: 44px;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
}
.node::before {
  content: '';
  width: 11px;
  height: 11px;
  border: 2px solid currentColor;
  background: #172639;
  border-radius: 50%;
}
.node:last-child::before {
  width: 15px;
  height: 15px;
  background: currentColor;
  box-shadow: 0 0 0 7px #ffa69e47;
}
.tag {
  position: absolute;
  bottom: 90%;
  white-space: nowrap;
  background: #101b2c;
  color: white;
  border-radius: 6px;
  padding: 6px 11px;
  font-size: 12px;
  opacity: 0;
  pointer-events: none;
}
.node:nth-child(2) .tag {
  left: 0;
}
.node:last-child .tag {
  right: 0;
}
.node:nth-child(3) .tag {
  left: auto;
  transform: translateX(10%);
}
.node:is(:hover, :focus) .tag {
  opacity: 1;
}
.bar {
  font-size: 11px;
  border-top: 1px solid #ffffff38;
  padding-top: 20px;
}
a:hover {
  color: var(--color-powder-blush);
}
@media (width<700px) {
  h2 {
    font-size: min(10vw, 44px);
  }
  .sun {
    top: 32%;
    width: min(15vw, 10vh);
  }
  .signature {
    top: 45%;
  }
  .near {
    top: 16%;
    left: calc(43% + max(5.5vw, 5.225vh));
  }
  .runner {
    bottom: 53%;
    left: 43%;
    height: min(4.5vw, 2.5vh);
  }
  .east {
    left: calc(90% + max(5.5vw, 5.225vh));
    top: 27%;
  }
  .trail {
    inset: 57% 0 21%;
  }
  .bar nav {
    width: 100%;
    justify-content: space-between;
  }
}
@media (max-aspect-ratio: 1/1) {
  .sun {
    top: 32%;
    width: min(15vw, 10vh);
  }
}
@media (max-height: 650px) {
  .copy {
    top: 12%;
  }
  h2 {
    font-size: min(8vw, 36px);
  }
  .copy a {
    margin-top: 4px;
  }
  .sun {
    top: 24%;
    left: 81%;
  }
  .bar {
    bottom: 12px;
    padding-top: 10px;
  }
}
.returning {
  z-index: 60;
}
.returning .scene {
  position: fixed;
  inset: 0;
  pointer-events: none;
}
.returning .runner,
.returning .sky,
.returning .copy,
.returning .signature,
.returning .bar,
.returning svg,
.returning .sun {
  opacity: 0;
  transition: opacity 0.7s;
}
.returning .node {
  transform: translate(-50%, -40vh) scale(0.4);
  transition: transform 1.2s ease-in-out;
}
.returning .ridge {
  translate: 0 24%;
  scale: 1.12;
  transition:
    translate 1.7s,
    scale 1.7s;
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    .trail svg {
      animation: draw linear both;
      animation-timeline: scroll(root);
      animation-range: calc(100% - 65vh) calc(100% - 5vh);
    }
    .far {
      animation: drift linear both;
      animation-timeline: scroll(root);
      animation-range: calc(100% - 100vh) 100%;
    }
  }
}
@keyframes draw {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0);
  }
}
@keyframes drift {
  from {
    translate: 0 9%;
  }
  to {
    translate: 0 0;
  }
}
</style>
