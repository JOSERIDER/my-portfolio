<script setup lang="ts">
import { useTemplateRef } from 'vue'
import QuickOverview from './QuickOverview.vue'
import UiCvLink from '@/components/ui/UiCvLink.vue'
import { useSiteBar } from '@/composables/useSiteBar'
import { cvUrl, menuSections, profile } from '@/data/portfolio'

const overview = useTemplateRef('overview')
const links = menuSections()
const { compact, tucked, active } = useSiteBar(links.map(({ id }) => id))

defineExpose({ showOverview: () => overview.value?.show() })
</script>
<template>
  <header class="site" :class="{ compact, tucked }">
    <button
      type="button"
      aria-label="JA, quick overview"
      title="Quick overview"
      @click="overview?.show()"
    >
      JA
    </button>
    <span class="micro max-desk:hidden">{{ compact ? 'José Alvarez' : profile.location }}</span>
    <nav aria-label="Sections">
      <a
        v-for="s of links"
        :key="s.id"
        :href="'#' + s.id"
        :aria-current="active === s.id ? 'location' : undefined"
        :class="{ 'max-desk:hidden': compact && s.id === 'sobre-mi' }"
      >
        <span v-if="s.id === 'proceso'" class="desk:hidden">Work</span>
        <span :class="{ 'max-desk:hidden': s.id === 'proceso' }">{{ s.label }}</span>
        <span
          v-if="!compact"
          class="arrow"
          :class="{ 'max-desk:hidden': s.id !== 'contacto' }"
          aria-hidden="true"
        >
          ↘
        </span>
      </a>
    </nav>
    <UiCvLink
      v-if="compact && cvUrl"
      class="cv pressable rounded-full bg-icy-aqua text-charcoal focus-visible:outline-paper"
    >
      <span class="max-desk:sr-only">Download</span>
      CV
    </UiCvLink>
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
/* Over Home the menu scrolls away with the page, then returns as a bar that stays. */
.site {
  position: absolute;
  top: 3.5%;
  inset-inline: 0;
  padding-inline: var(--spacing-gutter);
  z-index: 40;
  view-transition-name: site-menu;
  translate: 0 -100%;
}
/* Cancel the translate, so the bar already waits above the screen when the menu becomes
   compact. In one rule with translate, the minifier would drop it. */
.site:not(.compact) {
  transform: translateY(100%);
  /* Stop a slide that is still running when Home returns. */
  transition: none;
}
.compact {
  position: fixed;
  top: 0;
  height: var(--bar);
  background: var(--color-surface);
  border-bottom: 1px solid var(--rule);
  translate: none;
  transition: translate 200ms var(--ease-out);
}
/* Keyboard focus brings the bar back. */
.tucked:not(:has(:focus-visible)) {
  translate: 0 -100%;
  transition-duration: 160ms;
}
button {
  font-size: 34px;
  letter-spacing: -0.1em;
}
.compact button {
  font-size: 26px;
}
nav {
  margin-left: auto;
  gap: clamp(20px, 2.6vw, 38px);
  /* Larger text settings grow the links only as far as the bar has room. */
  font-size: min(1rem, 1.9vw);
  letter-spacing: -0.02em;
}
nav a,
button {
  padding-block: 10px;
  line-height: 24px;
}
[aria-current] {
  text-decoration: underline;
  text-underline-offset: 0.4em;
}
.arrow {
  margin-left: 0.3em;
}
.cv {
  margin-left: clamp(0px, 1vw, 16px);
  padding: 6px 16px;
  font-size: min(0.875rem, 4.4vw);
  line-height: 24px;
  white-space: nowrap;
}
@media (width<900px) {
  .site {
    gap: 8px;
  }
  .site:not(.compact) {
    top: 1%;
  }
  button {
    font-size: 25px;
  }
  nav {
    gap: clamp(9px, 3.9vw, 25px);
    font-size: clamp(12px, 3.6vw, 0.9375rem);
  }
  .compact {
    gap: 16px;
  }
}
</style>
