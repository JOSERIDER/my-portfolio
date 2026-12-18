<script setup lang="ts">
import SkyParticles from '@/components/ui/SkyParticles.vue'
import { localClock, solarTimes } from '@/utils/algeciras'

const props = withDefaults(
  defineProps<{ phase: 'sunrise' | 'sunset'; travel?: number; returning?: boolean }>(),
  { travel: 0 },
)
const dawn = props.phase === 'sunrise'
const layers = dawn ? ['far', 'west', 'near', 'east'] : ['far', 'near', 'east']
const initialCommit = { x: 7, y: 86, label: 'initial commit' }
const nodes: { x: number; y: number; label: string; href?: string }[] = dawn
  ? [initialCommit, { x: 27, y: 57, label: 'journey begins' }]
  : [
      initialCommit,
      { x: 27, y: 57, label: 'checkout -b explore' },
      { x: 46, y: 22, label: 'merge experience' },
      { x: 64, y: 56, label: 'HEAD → main' },
      { x: 90, y: 9, label: 'next commit?', href: '#contacto' },
    ]

const clock = localClock.format(solarTimes(new Date())[props.phase])
</script>
<template>
  <div
    class="absolute inset-0 overflow-hidden bg-surface text-paper"
    :class="[phase, { returning }]"
    :style="{ '--travel': travel }"
  >
    <div class="sky absolute inset-0"></div>
    <SkyParticles class="stars" />
    <div class="sun"></div>
    <h1 v-if="dawn" class="signature font-display">Jose Alvarez</h1>
    <img
      v-for="layer in layers"
      :key="layer"
      class="ridge max-w-none"
      :class="layer"
      src="../../assets/hero/portada-montanas-overlay.webp"
      :alt="dawn && layer === 'near' ? 'Rocky mountain peaks rising through mist' : ''"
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
    <div class="trail absolute" :inert="travel > 0.16">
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
        :is="href ? 'a' : 'span'"
        v-for="{ x, y, label, href } in nodes"
        :key="label"
        :href="href"
        class="node pointer-events-auto"
        :style="{ left: x + '%', top: y + '%' }"
        tabindex="0"
        :aria-label="label"
      >
        <span class="tag">{{ label }}</span>
      </component>
    </div>

    <p class="stamp absolute caption right-gutter" title="Algeciras, Spain">
      {{ clock }} · {{ phase }}
    </p>
  </div>
</template>
<style scoped>
.sky {
  --sky-gradient: linear-gradient(
    var(--color-surface) 8%,
    #101521de 26%,
    #b0727266 47%,
    #ffb490 63%
  );
  background:
    var(--sky-gradient),
    url('@/assets/hero/portada-nubes.webp') center/cover;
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
  background: linear-gradient(
    transparent 46%,
    #14253c4a 55%,
    #111f35b5 70%,
    var(--color-surface) 94%
  );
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
@media (width<700px), (max-aspect-ratio: 1/1) {
  .sun {
    top: 32%;
    width: min(15vw, 10vh);
  }
}
@media (width<700px) {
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
}
@media (max-height: 650px) {
  .sun {
    top: 24%;
    left: 81%;
  }
}
.sunset .ridge {
  opacity: 0.68;
}
.sunset .near,
.sunset .runner {
  margin-left: 17%;
}
.sunset .shade {
  background:
    linear-gradient(90deg, #101e2bee 0%, #142434bd 34%, transparent 68%),
    linear-gradient(transparent 46%, #14253c4a 55%, #111f35b5 70%, var(--color-surface) 94%);
}
.sunset .trail {
  inset: 56% 0 22% 49%;
}
@media (width<800px) {
  .sunset .shade {
    background: linear-gradient(
      #0b1b2b55,
      transparent 30%,
      #102334ed 48%,
      var(--color-surface) 70%
    );
  }
  .sunset .near,
  .sunset .runner {
    margin-left: 0;
  }
  .sunset .trail {
    inset: 34% 0 55%;
  }
  .sunset .sun {
    top: 22%;
    left: 77%;
  }
  .sunset .runner {
    bottom: 66%;
  }
  .sunset .ridge {
    height: 66%;
    top: 12%;
    width: 115%;
  }
  .sunset .far {
    width: 160%;
  }
  .sunset .stamp {
    top: 26px;
    font-size: 9px;
  }
}
.returning .runner,
.returning .sky,
.returning .signature,
.returning svg,
.returning .stamp {
  opacity: 0;
  transition: opacity 0.7s;
}
.returning .node {
  transform: translate(-50%, -40vh) scale(0.4);
  transition: transform 1.2s ease-in-out;
}
.returning .ridge {
  opacity: 0.45;
  transition: opacity 0.9s;
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: scroll()) {
    .sunset .trail svg {
      animation: draw linear both;
      animation-timeline: scroll(root);
      animation-range: calc(100% - 65vh) calc(100% - 5vh);
    }
    .sunset .far {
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

.stamp {
  top: 28px;
  font-size: 11px;
  letter-spacing: 0.07em;
}
.returning .sun {
  translate: 0 40vh;
  opacity: 0;
  transition:
    translate 0.95s ease-in,
    opacity 0.4s 0.5s;
}
.sunrise .sky {
  --sky-gradient: linear-gradient(
    var(--color-surface) 8%,
    #192636cf 26%,
    #dda09466 47%,
    #ffbf97 63%
  );
  transform: scale(1.08) translateY(calc(-3% * var(--travel)));
}
.sunrise .stars {
  opacity: 0.8;
}
.sunrise .sun {
  top: 61%;
  left: 14%;
  transform: translate(-50%, calc(-72% - 14svh * var(--travel)));
}
.sunrise .signature {
  top: calc(47% - min(6vw, 10svh));
  transform: translateY(calc(-50% + 44svh * var(--travel)));
  font-size: min(18vw, 31svh);
}
.west {
  left: calc(13% + max(5.5vw, 5.225vh));
  top: 29%;
  filter: brightness(0.76) contrast(0.8);
}
.sunrise .ridge {
  transform-origin: 50% 32.5%;
  transform: translate(-50%, calc(-14svh * var(--travel))) scale(calc(1 + 0.23 * var(--travel)));
}
.sunrise .near {
  filter: brightness(0.88) contrast(1.02);
}
.sunrise .far {
  filter: sepia(0.13) brightness(1.06) contrast(0.64);
  translate: 0 calc(6svh * var(--travel));
}
.sunrise .shade {
  background: linear-gradient(transparent 61%, #2c4965a6 72%, var(--color-surface) 96%);
}
.sunrise .runner,
.sunrise .trail,
.sunrise .stamp {
  opacity: calc(1 - 6 * var(--travel));
}
.sunrise .runner {
  z-index: 1;
  left: 25%;
  bottom: 25.5%;
  pointer-events: none;
  color: #fff3dc;
  height: clamp(16px, 3.2svh, 40px);
}
.sunrise .trail svg {
  clip-path: inset(0 73% 0 0);
}
.sunrise .node:last-child .tag {
  right: auto;
}
.sunrise .trail {
  z-index: 2;
}
@media (width<700px) {
  .stamp {
    font-size: 9px;
    top: 66px;
  }
  .sunrise .runner {
    bottom: 30.5%;
    left: 23%;
  }
  .sunrise .signature {
    top: calc(48% - 6vw);
  }
  .sunrise .far {
    left: calc(69% + 7.7vh);
  }
  .sunrise .sun {
    top: 60%;
  }
}
@media (height<500px) {
  .stamp {
    top: 12px;
  }
  .sunrise .signature {
    font-size: 22svh;
    top: 32%;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .sunrise .sun {
    animation: rise 1.15s 0.8s var(--ease-out) backwards;
  }
  .sunrise .sky {
    animation: light 1.5s 0.55s both;
  }
  .sunrise .stars {
    animation: fade-stars 1.5s 0.55s backwards;
  }
  .sunrise .signature {
    animation: emerge 1s 1.1s var(--ease-out) backwards;
  }
  .sunrise .trail svg {
    animation: begin 0.8s 1.7s ease-out backwards;
  }
  .sunrise .runner,
  .sunrise .node {
    animation: appear 0.5s 1.7s backwards;
  }
  .sunrise .node:last-child {
    animation-delay: 2.25s;
  }
  .sunrise .node:last-child::before {
    animation: pulse 2.4s 2.5s ease-out infinite;
  }
}
@keyframes rise {
  from {
    translate: 0 16svh;
    opacity: 0;
  }
}
@keyframes light {
  from {
    opacity: 0.15;
  }
  to {
    opacity: 1;
  }
}
@keyframes fade-stars {
  from {
    opacity: 1;
  }
}
@keyframes emerge {
  from {
    translate: 0 10svh;
    opacity: 0;
  }
}
@keyframes begin {
  from {
    clip-path: inset(0 93% 0 0);
  }
}
@keyframes appear {
  from {
    opacity: 0;
  }
}
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 #ffa69e99;
  }
  75%,
  100% {
    box-shadow: 0 0 0 14px #ffa69e00;
  }
}
</style>
