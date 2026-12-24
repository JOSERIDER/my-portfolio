<script setup lang="ts">
import { useTemplateRef } from 'vue'
import IntroSection from './IntroSection.vue'
import ApproachSection from './ApproachSection.vue'
import AboutSection from './AboutSection.vue'
import { useOpening } from '@/composables/useOpening'

defineEmits<{ overview: [] }>()
const opening = useTemplateRef('opening')
useOpening(opening)
</script>
<template>
  <div id="inicio" ref="opening" class="opening">
    <div id="enfoque" class="reading-anchor"></div>
    <div id="sobre-mi" class="portrait-anchor"></div>
    <div class="stage">
      <IntroSection @overview="$emit('overview')" />
      <ApproachSection />
      <AboutSection />
    </div>
  </div>
</template>
<style>
@media (prefers-reduced-motion: reduce) {
  .opening {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .stage {
    display: contents;
  }
  .opening .home {
    grid-area: 1/1;
  }
  .reading-anchor,
  .opening .approach {
    grid-area: 2/1;
  }
  .portrait-anchor,
  .opening .about {
    grid-area: 3/1;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .opening {
    --duration: 260svh;
    /* About rests here before the wave. On narrow screens its own height gives that time. */
    --rest: 60svh;
    position: relative;
    overflow-anchor: none;
  }
  .opening::after {
    display: block;
    content: '';
    height: calc(var(--duration) + var(--rest));
  }
  @media (width < 900px) {
    .opening {
      --rest: 0svh;
    }
  }
  .stage {
    position: sticky;
    top: 0;
    isolation: isolate;
  }
  .reading-anchor,
  .portrait-anchor {
    position: absolute;
    top: var(--duration);
  }
  .reading-anchor {
    top: calc(0.25 * var(--duration));
  }
  .opening .home,
  .opening .approach {
    position: absolute;
    inset: 0;
    height: 100svh;
  }
  .opening .home {
    z-index: 1;
  }
  .opening .about {
    min-height: 100svh;
  }
  .opening .approach {
    z-index: 2;
    pointer-events: none;
  }
}
</style>
