<script setup lang="ts">
import SkyParticles from '@/components/ui/SkyParticles.vue'
import LivingWave from '@/components/ui/LivingWave.vue'
import RidgeLayers from '@/components/ui/RidgeLayers.vue'
import UiCvLink from '@/components/ui/UiCvLink.vue'
import { reducedMotion } from '@/utils/reducedMotion'
import { cvUrl, experience, experienceYears, profile } from '@/data/portfolio'
import sierra from '@/assets/contours/sierraLastLight.svg?raw'
import horizon from '@/assets/contours/horizon.svg?raw'
import firstCurrent from '@/assets/contours/firstCurrent.svg?raw'
import nearCurrent from '@/assets/contours/nearCurrent.svg?raw'
import foreshore from '@/assets/contours/foreshore.svg?raw'

defineEmits<{ overview: [] }>()

const stack = [profile.technologies.slice(0, 2).join(' & '), experienceYears()]
  .filter(Boolean)
  .join(' · ')

// Links jump to their section. This one plays the first scene, unless the keyboard follows it.
function explore(event: MouseEvent) {
  if (!event.detail || reducedMotion.matches) return
  event.preventDefault()
  history.pushState(null, '', '#enfoque')
  document.getElementById('enfoque')?.scrollIntoView({ behavior: 'smooth' })
}
</script>
<template>
  <section class="panel home" aria-label="Home">
    <SkyParticles scene="home" />
    <h1 class="signature">
      José
      <br />
      Alvarez
    </h1>
    <div class="landscape" aria-hidden="true">
      <div class="afterglow"></div>
      <RidgeLayers :source="sierra" class="layer sierra" />
      <div class="ocean">
        <LivingWave :source="horizon" class="layer horizon" :height="4" />
        <LivingWave
          :source="firstCurrent"
          class="layer first"
          :height="6"
          :offset="1.1"
          :foam="4"
        />
        <LivingWave :source="nearCurrent" class="layer near" :height="8" :offset="2.3" :foam="6" />
        <LivingWave :source="foreshore" class="layer coast" :height="6" :offset="3.6" />
      </div>
    </div>
    <div class="foot">
      <div>
        <p>{{ profile.role }}</p>
        <p v-if="stack" class="stack">{{ stack }}</p>
        <div class="actions">
          <UiCvLink v-if="cvUrl" class="action pressable" />
          <a
            v-if="experience.length"
            href="#proceso"
            class="action pressable"
            :class="{ quiet: cvUrl }"
          >
            View experience
          </a>
          <button type="button" class="action quiet pressable" @click="$emit('overview')">
            Quick overview
          </button>
        </div>
      </div>
      <a href="#enfoque" class="explore micro" @click.exact="explore">
        Scroll to explore
        <span aria-hidden="true">↓</span>
      </a>
    </div>
  </section>
</template>
<style scoped>
@reference "../../assets/main.css";

.home {
  height: max(100svh, 570px);
  background: linear-gradient(
    var(--color-surface),
    #202524 32%,
    #304340 51%,
    #899f96 68%,
    var(--abyss)
  );
}
h1 {
  position: absolute;
  left: var(--spacing-gutter);
  top: 14.44%;
  font-size: min(11.4vw, 18.3svh);
  line-height: 1.04;
  padding-right: 0.05em;
}
.sierra {
  --lit: 0.5;
  --shade: var(--abyss);
  --mist: 0.3;
  --mist-color: #d8e2d2;
  top: 40.22%;
  width: 129.9%;
  height: 84.08%;
}

.landscape {
  z-index: 0;
}
@media (prefers-reduced-motion: no-preference) {
  h1 {
    transform: translateY(calc(var(--climb, 0) * 55svh));
  }
  /* The last light leaves the ridges while fog fills the valleys. */
  .sierra {
    --lit: calc(0.5 + 0.35 * var(--climb, 0));
    --shadow: calc(0.5 * var(--climb, 0));
    --mist: calc(0.3 + 0.35 * var(--climb, 0));
    transform-origin: left bottom;
    transform: translateY(calc(-38svh * var(--climb, 0))) scale(calc(1 + 0.35 * var(--climb, 0)));
  }
  /* The horizon lags behind while the nearest ridges climb over the title. */
  .sierra :deep(:is(.ridge, .mist)) {
    transform-origin: 40% bottom;
    transform: translate(
        calc(var(--near) * var(--climb, 0) * -5%),
        calc((0.4 - var(--near)) * var(--climb, 0) * 20svh)
      )
      scale(calc(1 + var(--near) * var(--climb, 0) * 0.16));
  }
  .afterglow {
    opacity: calc(var(--climb, 0) * 1.6);
    transform: translateY(calc((1 - var(--climb, 0)) * 26svh));
  }
  .ocean {
    scale: calc(1 + 0.3 * var(--climb, 0)) calc(1 + 1.15 * var(--climb, 0));
  }
  .home .first,
  .home .near {
    transform: scale(calc(1 + 0.7 * var(--climb, 0)), calc(1 + 0.38 * var(--climb, 0)));
  }
  .home .coast {
    transform-origin: bottom;
    transform: scaleY(calc(1 + 2.8 * var(--climb, 0)));
  }
  .foot {
    opacity: var(--chrome, 1);
  }
}
.afterglow {
  position: absolute;
  inset: 0 0 20%;
  opacity: 0;
  background: radial-gradient(
    ellipse 62% 58% at 64% 62%,
    --alpha(var(--sunset) / 62%),
    --alpha(var(--sunset) / 20%) 52%,
    transparent
  );
}
.landscape::after {
  @apply eased;
  --tone: var(--color-surface);
  content: '';
  position: absolute;
  inset: 94% 0 0;
  background: linear-gradient(var(--rise));
}
.ocean {
  position: absolute;
  inset: 0;
  transform-origin: bottom;
  --crest-foam: #cfe9df;
}
.ocean .layer {
  bottom: -3.34%;
}
.horizon {
  height: 46.2%;
}
.first {
  transform-origin: bottom right;
  height: 42.3%;
}
.near {
  transform-origin: bottom left;
  height: 42.7%;
}
.ocean .coast {
  bottom: 0;
  height: 23.31%;
}

.foot {
  position: absolute;
  inset: auto var(--spacing-gutter) 4.7%;
  display: flex;
  align-items: end;
  justify-content: space-between;
}
p {
  font-size: clamp(1.4375rem, 2.15vw, 2.6875rem);
  letter-spacing: -0.036em;
  line-height: 1.2;
}
.stack {
  margin-top: 0.25em;
  font-size: clamp(1.0625rem, 1.46vw, 1.8125rem);
  letter-spacing: -0.02em;
  color: var(--foam);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: clamp(14px, 2.4svh, 26px);
}
.action {
  padding: 10px 22px;
  border: 1px solid var(--sunset);
  border-radius: 99px;
  background: var(--sunset);
  color: var(--color-charcoal);
  font-weight: 500;
  line-height: 1.5rem;
}
.action:focus-visible {
  outline-color: var(--color-paper);
}
.quiet {
  border-color: --alpha(var(--color-paper) / 60%);
  background: --alpha(var(--color-surface) / 35%);
  color: inherit;
}
.explore {
  display: flex;
  align-items: center;
  gap: 20px;
  font-size: 0.8125rem;
  min-height: 44px;
}
.explore span {
  font: 2.125rem var(--font-sans);
}
@media (width<56.25rem) {
  .foot {
    isolation: isolate;
  }
  /* The water darkens behind the text, which reaches the foam on narrow
     screens. In rem, so that it also covers the taller text of large text settings. */
  .foot::before {
    @apply eased;
    --tone: --alpha(var(--abyss) / 88%);
    --stop: 56px;
    content: '';
    position: absolute;
    inset: -56px calc(-1 * var(--spacing-gutter)) calc(-1 * var(--floor, 4.7svh));
    z-index: -1;
    background: linear-gradient(var(--rise), var(--color-surface));
  }
}
@media (width<900px) {
  h1 {
    font-size: min(23vw, 15svh);
    line-height: 0.96;
  }
  .sierra {
    width: 181%;
    left: -24%;
    height: 68%;
    top: 42%;
  }
  .ocean {
    width: 135%;
    left: -23%;
    height: 88%;
    bottom: 0;
    top: auto;
  }
  .foot {
    display: grid;
    gap: 8px;
    bottom: 3%;
    --floor: 3svh;
  }
  p {
    font-size: clamp(1.125rem, 4.7vw, 1.6875rem);
  }
  .stack {
    font-size: clamp(0.9375rem, 3.9vw, 1.375rem);
  }
  .actions {
    gap: 8px;
  }
  .action {
    padding-inline: 16px;
  }
  .explore {
    font-size: 0.6875rem;
    gap: 10px;
  }
  .explore span {
    font-size: 1.4375rem;
  }
}
</style>
