<script setup lang="ts">
import { ref } from 'vue'
import QuickOverview from './QuickOverview.vue'
import { sections } from '@/data/portfolio'
defineProps<{ opacity: number }>()
const overview = ref<InstanceType<typeof QuickOverview>>()
</script>
<template>
  <header class="site" :style="{ opacity }">
    <button
      type="button"
      aria-label="Quick overview"
      title="Quick overview"
      @click="overview?.show()"
    >
      JA
    </button>
    <span class="micro max-desk:hidden">Algeciras, Spain</span>
    <nav aria-label="Sections">
      <a v-for="s of sections.slice(2)" :key="s.id" :href="'#' + s.id">
        <span v-if="s.id === 'proceso'" class="desk:hidden">Work</span>
        <span :class="{ 'max-desk:hidden': s.id === 'proceso' }">{{ s.label }}</span>
        <span :class="{ 'max-desk:hidden': s.id !== 'contacto' }">↘</span>
      </a>
    </nav>
  </header>
  <QuickOverview ref="overview" />
</template>
<style scoped>
.site,
nav {
  display: flex;
  align-items: center;
  font-weight: 500;
  gap: 19px;
}
.site {
  position: absolute;
  top: 3.5%;
  inset-inline: var(--spacing-gutter);
  z-index: 5;
}
button {
  font-size: 34px;
  letter-spacing: -0.1em;
}
nav {
  margin-left: auto;
  gap: clamp(20px, 2.6vw, 38px);
  font-size: 16px;
  letter-spacing: -0.02em;
}
a,
button {
  padding-block: 10px;
  line-height: 24px;
}
a span:last-child {
  margin-left: 0.3em;
}
@media (width<900px) {
  .site {
    top: 1%;
    gap: 8px;
  }
  button {
    font-size: 25px;
  }
  nav {
    gap: clamp(10px, 5vw, 25px);
    font-size: clamp(12px, 3.6vw, 15px);
  }
}
</style>
