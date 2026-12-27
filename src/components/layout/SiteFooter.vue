<script setup lang="ts">
import ContactSection from '@/components/sections/ContactSection.vue'
import SkyParticles from '@/components/ui/SkyParticles.vue'
import SummitScene from '@/components/ui/SummitScene.vue'
import UiSocialLinks from '@/components/ui/UiSocialLinks.vue'
import { legalLinks, menuSections } from '@/data/portfolio'

const links = menuSections().filter(({ id }) => id !== 'contacto')
const year = new Date().getFullYear()
</script>
<template>
  <footer class="panel pinned summit">
    <div class="vista">
      <div class="landscape" aria-hidden="true">
        <div class="night enter-scene"><SkyParticles scene="contact" /></div>
        <div class="daybreak on-pin"></div>
        <SummitScene />
      </div>
      <ContactSection />
      <div class="bar micro">
        <span>© {{ year }} José Alvarez</span>
        <UiSocialLinks />
        <a v-for="link in legalLinks" :key="link.label" :href="link.url">{{ link.label }}</a>
        <nav aria-label="Footer">
          <a
            v-for="section in links"
            :key="section.id"
            :href="'#' + section.id"
            class="max-desk:hidden"
          >
            {{ section.label }}
          </a>
          <a href="#inicio">
            Back to top
            <span aria-hidden="true">↑</span>
          </a>
        </nav>
      </div>
    </div>
  </footer>
</template>
<style scoped>
@reference "../../assets/main.css";

.vista {
  position: relative;
  isolation: isolate;
  min-height: max(100svh, 650px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.daybreak {
  @apply eased;
  --tone: --alpha(var(--sunset) / 62%);
  --horizon: 62%;
  position: absolute;
  inset: 0;
  opacity: 0.55;
  background:
    radial-gradient(
      ellipse 46% 40% at 66% var(--horizon),
      --alpha(var(--sky) / 60%),
      --alpha(var(--sky) / 51%) 25%,
      --alpha(var(--sky) / 30%) 50%,
      --alpha(var(--sky) / 9%) 75%,
      transparent
    ),
    radial-gradient(ellipse 95% 56% at 62% calc(var(--horizon) + 8%), var(--fall)),
    linear-gradient(transparent 12%, #1d4552 52%, #7d6f68 74%);
}
.night {
  position: absolute;
  inset: 0;
  --motion: illuminate;
  --curve: var(--smooth);
}
/* Night holds while Contact arrives. The rest of the scroll brings the day over the ridge. */
@media (prefers-reduced-motion: no-preference) {
  .summit {
    overflow-anchor: none;
  }
  .summit::after {
    content: '';
    display: block;
    height: 50svh;
  }
  .vista {
    position: sticky;
    top: 0;
  }
  .daybreak {
    --motion: daybreak;
  }
  @supports (animation-timeline: view()) and (animation-range: entry-crossing) {
    .night :deep(.stars) {
      animation:
        heavens linear both,
        fade-stars linear both;
      animation-timeline: --scene, --pinned;
      animation-range:
        cover 0% cover 85svh,
        contain;
    }
    .contact :deep(.invitation),
    .contact :deep(.options) {
      animation: arrive var(--ease-out) both;
      animation-timeline: --scene;
      animation-range: cover 10svh cover 80svh;
    }
    .contact :deep(.options) {
      --distance: -4svh;
    }
    .night::before {
      @apply eased;
      --tone: #245461aa;
      --stop: 65%;
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 65% 60%, var(--fall));
      animation: dim var(--smooth) both;
      animation-timeline: --scene;
      animation-range: cover 35svh cover 85svh;
    }
  }
}
@keyframes fade-stars {
  to {
    opacity: 0.15;
  }
}
@keyframes heavens {
  from {
    transform: translateY(-14svh);
  }
}
@keyframes arrive {
  from {
    transform: translateY(var(--distance, -9svh));
  }
}
/* Without view timelines, useParallax moves the scene from JavaScript. */
@supports not ((animation-timeline: view()) and (animation-range: entry-crossing)) {
  @media (prefers-reduced-motion: no-preference) {
    .night {
      translate: 0 calc((var(--pass, 0.5) - 0.5) * 27svh);
    }
  }
}
.bar,
nav {
  display: flex;
  align-items: center;
  gap: 12px 32px;
  flex-wrap: wrap;
}
.bar {
  margin-top: auto;
  min-height: 9.33svh;
  padding: 18px var(--spacing-gutter);
  background: var(--color-charcoal);
  border-top: 1px solid var(--rule);
}
nav {
  margin-left: auto;
}
a {
  padding-block: 10px;
}
@media (width<900px) {
  .daybreak {
    --horizon: 84%;
  }
  .bar {
    gap: 6px 12px;
    font-size: 0.75rem;
  }
  .bar a {
    padding-block: 14px;
  }
}
</style>
<style>
/* Global keyframes, because scoped styles rename them and --motion would lose the reference. */
@keyframes daybreak {
  from {
    opacity: 0;
    transform: translateY(24svh);
  }
  to {
    opacity: 1;
  }
}
</style>
