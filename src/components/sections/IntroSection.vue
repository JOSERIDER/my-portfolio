<script setup lang="ts">
import SiteMenu from '@/components/layout/SiteMenu.vue'
import SkyParticles from '@/components/ui/SkyParticles.vue'
import LivingWave from '@/components/ui/LivingWave.vue'
import RidgeLayers from '@/components/ui/RidgeLayers.vue'
import { profile } from '@/data/portfolio'
import sierra from '@/assets/contours/sierraLastLight.svg?raw'
import horizon from '@/assets/contours/horizon.svg?raw'
import firstCurrent from '@/assets/contours/firstCurrent.svg?raw'
import nearCurrent from '@/assets/contours/nearCurrent.svg?raw'
import foreshore from '@/assets/contours/foreshore.svg?raw'

// Links jump to their section. This one plays the first scene, unless the keyboard follows it.
function explore(event: MouseEvent) {
  if (!event.detail || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  event.preventDefault()
  history.pushState(null, '', '#enfoque')
  document.getElementById('enfoque')?.scrollIntoView({ behavior: 'smooth' })
}
</script>
<template>
  <section class="panel home" aria-label="Home">
    <SkyParticles scene="home" />
    <SiteMenu />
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
      <p>{{ profile.role }}, trail runner &amp; surfer</p>
      <a href="#enfoque" class="micro" @click.exact="explore">
        Scroll to explore
        <span aria-hidden="true">↓</span>
      </a>
    </div>
  </section>
</template>
<style scoped>
.home {
  height: max(100svh, 570px);
  background: linear-gradient(#20211f, #202524 32%, #304340 51%, #899f96 68%, #061d29);
}
h1 {
  position: absolute;
  left: 3.125%;
  top: 14.44%;
  font-size: min(11.4vw, 18.3svh);
  line-height: 1.04;
  padding-right: 0.05em;
}
.sierra {
  --lit: 0.5;
  --shade: #061d29;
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
  .foot,
  :deep(.site) {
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
  content: '';
  position: absolute;
  inset: 94% 0 0;
  background: linear-gradient(transparent, var(--color-surface));
}
.ocean {
  position: absolute;
  inset: 0;
  transform-origin: bottom;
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
  inset: auto var(--spacing-gutter) 4.7% 3.125%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
p {
  position: relative;
  top: 1.75svh;
  font-size: clamp(23px, 2.15vw, 43px);
  letter-spacing: -0.036em;
  line-height: 1.2;
}
a {
  display: flex;
  align-items: center;
  gap: 20px;
  font-size: 13px;
  min-height: 44px;
}
.ocean {
  --crest-foam: #cfe9df;
}
a span {
  font: 34px var(--font-sans);
}
@media (width<900px) {
  h1 {
    font-size: min(23vw, 15svh);
    left: 4%;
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
    left: var(--spacing-gutter);
  }
  p {
    top: 0;
    font-size: clamp(18px, 4.7vw, 27px);
  }
  a {
    font-size: 11px;
    gap: 10px;
  }
  a span {
    font-size: 23px;
  }
}
</style>
