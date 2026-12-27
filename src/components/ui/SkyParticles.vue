<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useShootingStar } from '@/composables/useShootingStar'
import { useStarRepulsion } from '@/composables/useStarRepulsion'
import { starsOf, type StarScene } from '@/data/stars'

const props = defineProps<{ scene: StarScene }>()
const stars = starsOf(props.scene)
const sky = useTemplateRef('sky')

if (props.scene === 'home') useStarRepulsion(sky)
const hasShootingStar = props.scene === 'home' || props.scene === 'contact'
const shootingStar = hasShootingStar ? useShootingStar(sky) : ref()
</script>
<template>
  <div ref="sky" class="stars" aria-hidden="true">
    <span v-for="({ left, top, src }, i) in stars" :key="i" :style="{ left, top }">
      <i :style="{ backgroundImage: `url(${src})` }"></i>
    </span>
  </div>
  <div
    v-if="shootingStar"
    class="shooting-star"
    aria-hidden="true"
    :style="shootingStar"
    @animationend="shootingStar = undefined"
    @animationcancel="shootingStar = undefined"
  ></div>
</template>
<style scoped>
.stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.65;
}
.shooting-star {
  position: absolute;
  pointer-events: none;
  width: 14vmin;
  height: 2px;
  border-radius: 100%;
  background: linear-gradient(to right, transparent, var(--color-icy-aqua) 85%, white);
  filter: drop-shadow(0 0 4px var(--color-icy-aqua));
  transform-origin: left center;
  opacity: 0;
  animation: shoot 950ms ease-out forwards;
}
@keyframes shoot {
  from {
    transform: translateX(-100%) scaleX(0.1);
  }
  15% {
    opacity: 1;
  }
  to {
    transform: translateX(23vmin);
    opacity: 0;
  }
}
span {
  position: absolute;
  width: 13.889%;
  height: 8.89%;
}
i {
  display: block;
  width: 100%;
  height: 100%;
  background-size: 100% 100%;
  background-repeat: no-repeat;
  transition: translate 0.46s var(--ease-out);
}
@media (width<900px) {
  span {
    width: 24%;
  }
}
</style>
