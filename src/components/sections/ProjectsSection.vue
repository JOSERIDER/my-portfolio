<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { projectId, projects } from '@/data/projects'
import { projectImage } from '@/utils/projectImages'
import LivingWave from '@/components/ui/LivingWave.vue'
import UiTechnologies from '@/components/ui/UiTechnologies.vue'
import SkyParticles from '@/components/ui/SkyParticles.vue'
import ProjectDetail from './ProjectDetail.vue'
import backSwell from '@/assets/contours/backSwell.svg?raw'
import backLight from '@/assets/contours/reflectedLight0.svg?raw'
import frontSwell from '@/assets/contours/frontSwell.svg?raw'
import frontLight from '@/assets/contours/reflectedLight1.svg?raw'

const detail = useTemplateRef('detail')
const cards = projects.map((project) => ({
  ...project,
  id: projectId(project),
  preview: projectImage(project.slug, 'preview'),
}))
const swells = [
  { name: 'back', layers: [backSwell, backLight], height: 6, offset: 0 },
  { name: 'front', layers: [frontSwell, frontLight], height: 9, offset: 1.3 },
]
</script>
<template>
  <section class="panel projects" aria-labelledby="projects-title">
    <div class="landscape" aria-hidden="true">
      <div v-for="swell in swells" :key="swell.name" class="swell enter-scene" :class="swell.name">
        <LivingWave
          v-for="(source, i) in swell.layers"
          :key="i"
          class="layer"
          :source="source"
          :height="swell.height"
          :offset="swell.offset"
        />
      </div>
      <div class="dusk"><SkyParticles scene="dusk" /></div>
    </div>
    <div class="intro enter-scene">
      <h2 id="projects-title">Personal projects</h2>
      <p class="hint">Pick one to see how it works</p>
    </div>
    <ul class="list">
      <li v-for="(project, i) in cards" :id="project.id" :key="project.slug">
        <article>
          <div class="picture">
            <div class="crest shoreline"></div>
            <img
              v-if="project.preview"
              class="shoreline"
              :src="project.preview"
              alt=""
              loading="lazy"
            />
          </div>
          <h3>
            <button type="button" aria-haspopup="dialog" @click="detail?.show(i)">
              {{ project.name }}
            </button>
            <span class="arrow" aria-hidden="true">↗</span>
          </h3>
          <p>{{ project.summary }}</p>
          <UiTechnologies class="technologies" :names="project.technologies.slice(0, 3)" />
        </article>
      </li>
    </ul>
    <ProjectDetail ref="detail" />
  </section>
</template>
<style scoped>
.projects {
  --columns: 3;
  min-height: max(710px, 65.97vw);
  padding: max(6.4vw, var(--bar) + 24px) var(--spacing-gutter) 15.7vw;
  color: var(--shell);
  /* Start where the dive of Experience ends, and finish in the night of Contact. */
  background: linear-gradient(var(--deep), #073647 44%, var(--abyss) 77%, var(--color-surface));
}
/* The water keeps its size when more projects make the section taller. */
.swell {
  position: absolute;
  inset: 16.4vw 0 auto;
  height: 74.9vw;
  --from: 19;
}
.front {
  top: 30.6vw;
  height: 64.2vw;
  --from: 38;
}
.swell .layer {
  height: 100%;
}
.dusk {
  position: absolute;
  inset: auto 0 0;
  height: max(62.5vw, 700px);
}
.hint {
  margin-top: 1.7vw;
  font-size: clamp(1rem, 1.46vw, 1.75rem);
  letter-spacing: -0.02em;
  color: var(--foam);
}
.list > li {
  scroll-margin-top: calc(var(--bar) + 24px);
}
.list {
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  gap: clamp(48px, 5vw, 96px) 1.95vw;
  margin-top: 4vw;
}
article {
  position: relative;
  overflow-wrap: anywhere;
}
.picture {
  position: relative;
  aspect-ratio: 424/276;
}
.crest,
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  --cut: 9%;
}
img {
  object-fit: cover;
  object-position: top;
}
.crest {
  inset: 1px;
  width: auto;
  height: auto;
  background: var(--signature);
  transition: transform 0.2s var(--ease-out);
}
h3 {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: clamp(20px, 1.8vw, 40px);
  font-size: clamp(1.625rem, 2.15vw, 2.875rem);
  line-height: 1.2;
}
button {
  /* A long project name may take two lines. */
  white-space: normal;
  text-align: left;
  /* Keep the focused project clear of the fixed menu. */
  scroll-margin-top: calc(var(--bar) + 24px);
}
/* The whole card opens the project. */
button::after {
  content: '';
  position: absolute;
  inset: 0;
}
button:focus-visible {
  outline: none;
}
button:focus-visible::after {
  outline: 2px solid currentColor;
  outline-offset: 8px;
}
.arrow {
  color: var(--ocean);
  font-family: var(--font-sans);
  transition: transform 0.2s var(--ease-out);
}
article p {
  margin-top: 0.5em;
  font-size: clamp(1rem, 1.25vw, 1.625rem);
  line-height: 1.4;
  letter-spacing: -0.02em;
  color: var(--foam);
}
.technologies {
  margin-top: 1em;
  font-size: clamp(0.75rem, 0.83vw, 1.0625rem);
  color: var(--ocean);
}
article:has(button:focus-visible) .crest {
  transform: translateY(8px);
}
@media (hover: hover) and (pointer: fine) {
  article:hover {
    .crest {
      transform: translateY(8px);
    }
    .arrow {
      transform: translate(4px, -4px);
    }
  }
}
@media (width<900px) {
  .projects {
    --columns: 1;
    padding-block: calc(var(--bar) + 24px) 150px;
  }
  .swell {
    inset: 130px -60% auto 0;
    height: 620px;
  }
  .front {
    top: 420px;
  }
  .hint {
    margin-top: 14px;
  }
  .list {
    margin-top: 32px;
    gap: 56px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) and (animation-range: entry-crossing) {
    .intro {
      --motion: emerge;
      --curve: var(--ease-out);
      --from: 8;
      animation-range: cover 20svh cover 57svh;
    }
    /* Each card follows its own way into the viewport, so the list can grow. The cards
       of a row rise as one. */
    .list > li {
      view-timeline: --card;
    }
    article,
    .crest {
      animation: surface var(--ease-out) both;
      animation-timeline: --card;
      animation-range: cover 10svh cover 45svh;
    }
    .crest {
      animation-name: drain;
      animation-timing-function: var(--smooth);
      animation-range-start: cover 30svh;
    }
    /* Show the card that receives the keyboard focus before its turn. */
    .list > li:has(:focus-visible) :is(article, .crest) {
      animation: none;
    }
    .dusk {
      animation: illuminate linear both;
      animation-timeline: view();
      animation-range: entry-crossing calc(100% - 40svh) entry-crossing 100%;
    }
  }
}
@keyframes surface {
  from {
    opacity: 0;
    translate: 0 calc(8 * var(--unit));
  }
  20% {
    opacity: 1;
  }
}
@keyframes drain {
  from {
    translate: 0 26px;
  }
}
</style>
<style>
/* Global keyframes, because scoped styles rename them and --motion would lose the reference. */
@keyframes emerge {
  from {
    opacity: 0;
    translate: 0 calc(var(--from) * var(--unit));
  }
  60% {
    opacity: 1;
  }
}
</style>
