<script setup lang="ts">
import RidgeLayers from '@/components/ui/RidgeLayers.vue'
import SkyParticles from '@/components/ui/SkyParticles.vue'
import dawnRidgelines from '@/assets/contours/dawnRidgelines.svg?raw'
</script>
<template>
  <section class="panel approach" aria-label="Approach">
    <div class="night"><SkyParticles scene="dawn" /></div>
    <div class="landscape" aria-hidden="true">
      <div class="sunrise"></div>
      <RidgeLayers :source="dawnRidgelines" class="layer mountains" />
      <img class="layer hill far" src="@/assets/contours/foothill0.svg" alt="" />
      <img class="layer hill middle" src="@/assets/contours/foothill1.svg" alt="" />
      <img class="layer hill near" src="@/assets/contours/foothill2.svg" alt="" />
    </div>
    <div aria-hidden="true" class="clouds">
      <span v-for="i in 4" :key="i" :style="{ '--bank': i }"></span>
    </div>
    <span aria-hidden="true" class="ahead">About me</span>
    <h2 class="signature">
      I build fast, accessible interfaces
      <br class="max-desk:hidden" />
      that feel natural on any screen.
    </h2>
  </section>
</template>
<style scoped>
@reference "../../assets/main.css";

.approach {
  height: clamp(480px, 47.22vw, 90svh);
  background: linear-gradient(
    var(--color-surface),
    #24393c 38%,
    #547f80 63%,
    var(--sky) 76%,
    var(--sand)
  );
}
.night,
.sunrise,
.clouds,
.ahead {
  display: none;
}
.mountains {
  --sun: #ffb27a;
  --lit: 0.5;
  --mist: 0.35;
  --mist-color: #fbeedb;
  top: 43.68%;
  height: 103.4%;
}
.hill {
  bottom: -17.65%;
}
.far {
  height: 53.74%;
}
.middle {
  height: 47.27%;
}
.near {
  height: 42.69%;
}
.landscape::after {
  @apply eased;
  --tone: var(--sand);
  --stop: 97%;
  content: '';
  position: absolute;
  inset: 76.47% 0 0;
  background: linear-gradient(var(--rise));
}
.approach h2 {
  position: relative;
  top: 26.91%;
  margin: auto;
  width: fit-content;
  text-align: center;
  text-transform: uppercase;
  font-size: 3.6vw;
  line-height: 1.08;
  --signature: linear-gradient(
    90deg,
    var(--color-powder-blush),
    var(--color-vanilla-cream),
    var(--color-icy-aqua),
    var(--color-light-blue),
    #929aa2,
    #979fa6
  );
}
@media (width<900px) {
  .approach {
    height: max(72svh, 490px);
  }
  .approach h2 {
    top: 20%;
    width: 90%;
    font-size: min(8.2vw, 6.3svh);
    text-wrap: balance;
  }
  .mountains {
    width: 170%;
    left: -35%;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .approach {
    display: grid;
    place-items: center;
    background: var(--color-surface);
    /* One moving silhouette clips both the charcoal and the letters. */
    mask-image: url('@/assets/contours/sierraLastLight.svg'), linear-gradient(black, black);
    mask-repeat: no-repeat;
    mask-size:
      130% 100%,
      100% 110%;
    mask-position:
      left var(--edge, 100svh),
      left calc(var(--edge, 100svh) + 60svh);
  }
  /* Dawn breaks under the phrase, then the camera flies between its lines. */
  .landscape {
    opacity: var(--daylight, 0);
    transform: translateY(calc(var(--flight, 0) * 34svh)) scale(calc(1 + var(--flight, 0) * 0.7));
    transform-origin: 50% 70%;
    background: linear-gradient(
      transparent 44%,
      #24393c 62%,
      #547f80 77%,
      var(--sky) 90%,
      var(--sand)
    );
  }
  .landscape::after {
    opacity: 0.35;
  }
  /* Stars fill the sky until the sun clears the far ridge. */
  .night {
    display: block;
    position: absolute;
    inset: 0;
    z-index: -1;
    /* Every star carries a filter, so keep them on a layer that never repaints. */
    will-change: opacity, transform;
    opacity: calc(0.7 * (1 - var(--dawn, 0)) * (1 - var(--flight, 0)));
    transform: translateY(calc((0.5 - var(--dawn, 0)) * 9svh));
  }
  .sunrise {
    display: block;
    position: absolute;
    left: 58%;
    top: 58%;
    width: max(17vw, 130px);
    aspect-ratio: 1;
    border-radius: 50%;
    /* Haze swallows the lower half of the disc. */
    background: linear-gradient(#ffe3b0, var(--sunset) 48%, transparent 82%);
    transform: translateY(calc((1 - var(--dawn, 0)) * 44svh));
  }
  .sunrise::before {
    content: '';
    position: absolute;
    inset: -190%;
    background: radial-gradient(
      closest-side,
      --alpha(var(--sky) / 52%) 18%,
      --alpha(var(--sunset) / 20%) 46%,
      transparent
    );
  }
  /* The camera crosses four cloud banks on its way to About. Each one opens after the last. */
  .clouds {
    display: block;
    position: absolute;
    inset: 0;
    overflow: hidden;
  }
  .clouds span {
    --through: clamp(0, var(--flight, 0) * 1.6 - var(--bank) * 0.15, 1);
    position: absolute;
    inset: 0;
    opacity: calc(var(--through) * (1 - var(--through)) * 4);
    background:
      radial-gradient(
        ellipse 30% 17% at 24% calc(44% + var(--bank) * 5%),
        --alpha(#8fb9b3 / 42%),
        transparent
      ),
      radial-gradient(
        ellipse 26% 15% at 74% calc(66% - var(--bank) * 6%),
        --alpha(var(--sky) / 13%),
        transparent
      ),
      radial-gradient(ellipse 34% 14% at 52% 82%, --alpha(#8fb9b3 / 40%), transparent);
    transform: scale(calc(0.8 + var(--through) * var(--through) * 3.4));
  }
  .clouds span:nth-child(even) {
    scale: -1 1;
  }
  .mountains {
    --lit: var(--dawn, 0);
    --mist: calc(0.85 - 0.45 * var(--dawn, 0));
    top: 52%;
    height: 78%;
  }
  .mountains :deep(:is(.ridge, .mist)) {
    transform: translateY(calc((1 - var(--dawn, 0)) * (8svh + var(--near) * 34svh)));
  }
  .hill {
    --near: 1.1;
    bottom: -34%;
    transform: translateY(calc((1 - var(--dawn, 0)) * (8svh + var(--near) * 34svh)));
  }
  .hill.middle {
    --near: 1.35;
  }
  .hill.near {
    --near: 1.6;
  }
  .approach h2 {
    top: auto;
    white-space: nowrap;
    transform-origin: var(--origin-x, 50%) var(--origin-y, 50%);
    transform: translate(var(--pan-x, 0px), var(--pan-y, 0px)) scale(var(--zoom, 0.8));
  }
  .ahead {
    display: block;
    position: absolute;
    white-space: nowrap;
    transform-origin: 0 0;
    color: var(--sunset);
  }
}
@media (width<900px) and (prefers-reduced-motion: no-preference) {
  .approach h2 {
    white-space: normal;
  }
}
</style>
