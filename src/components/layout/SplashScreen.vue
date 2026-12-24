<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

// Links to a section and visitors who prefer reduced motion go straight to the content.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const visible = ref(!window.location.hash && !reducedMotion.matches && !welcomed())

// Greet once per session. Browsers that block storage throw, and greet on every visit.
function welcomed() {
  try {
    const seen = sessionStorage.getItem('welcomed')
    sessionStorage.setItem('welcomed', 'true')
    return seen !== null
  } catch {
    return false
  }
}

const dismiss = () => (visible.value = false)

onMounted(() => {
  window.addEventListener('keydown', dismiss)
  reducedMotion.addEventListener('change', dismiss)
})
onUnmounted(() => {
  window.removeEventListener('keydown', dismiss)
  reducedMotion.removeEventListener('change', dismiss)
})
</script>
<template>
  <Transition name="splash">
    <div
      v-if="visible"
      class="splash fixed inset-0 z-60 grid place-items-center bg-surface touch-none"
      aria-hidden="true"
      @click="dismiss"
      @wheel.prevent
    >
      <svg viewBox="0 0 278 278">
        <defs>
          <linearGradient
            id="splash-frame"
            gradientUnits="userSpaceOnUse"
            x1="14.5"
            y1="14.5"
            x2="259.6"
            y2="259.6"
          >
            <stop stop-color="var(--lagoon)" />
            <stop offset="1" stop-color="var(--coral)" />
          </linearGradient>
          <linearGradient
            id="splash-monogram"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="84"
            x2="0"
            y2="176.5"
          >
            <stop stop-color="var(--sunset)" />
            <stop offset="1" stop-color="var(--tide)" />
          </linearGradient>
        </defs>
        <!-- The end overlaps the start by one unit to hide the seam at the top. -->
        <path d="M139 10H268V268H10V10H140" pathLength="1" @animationend="dismiss" />
        <text x="81" y="175">JA</text>
      </svg>
    </div>
  </Transition>
</template>
<style scoped>
.splash {
  --lagoon: #69b7ac;
  --coral: #ff8577;
  --tide: #397578;
}
.splash-leave-active {
  transition: opacity 250ms var(--ease-out);
}
.splash-leave-to {
  opacity: 0;
}
svg {
  width: 100px;
}
path {
  fill: none;
  stroke: url('#splash-frame');
  stroke-width: 20;
  stroke-dasharray: 1;
  animation: unwind 900ms var(--ease-in-out) forwards;
}
text {
  fill: url('#splash-monogram');
  font: 500 100px var(--font-sans);
  letter-spacing: -0.1em;
}
/* The gap follows the path clockwise from the middle of the top edge. */
@keyframes unwind {
  to {
    stroke-dashoffset: -1;
  }
}
</style>
