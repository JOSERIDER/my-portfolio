<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { projectId, projects } from '@/data/projects'
import UiCross from '@/components/ui/UiCross.vue'
import UiTechnologies from '@/components/ui/UiTechnologies.vue'
import { useEventListener } from '@/composables/useEventListener'
import { projectImage } from '@/utils/projectImages'

const panel = useTemplateRef('panel')
const content = useTemplateRef('content')
const title = useTemplateRef('title')
// The last project stays rendered while the sheet sinks.
const selected = ref(-1)
// The card that opened the sheet takes the focus back.
let openedFrom = 0
const project = computed(() => projects[selected.value])
const nextIndex = computed(() => (selected.value + 1) % projects.length)
const preview = computed(() => project.value && projectImage(project.value.slug, 'preview'))
const screens = computed(() => {
  if (!project.value) return []
  const { slug, name } = project.value
  return [
    { kind: 'desktop', src: projectImage(slug, 'desktop'), alt: `${name} on a wide screen` },
    { kind: 'mobile', src: projectImage(slug, 'mobile'), alt: `${name} on a phone` },
  ].filter(({ src }) => src)
})

// Each project has an address, so it can be shared and Back closes the sheet.
const addressOf = (index: number) => '#' + projectId(projects[index]!)
const indexOf = (hash: string) => projects.findIndex((_, index) => addressOf(index) === hash)

const close = () => panel.value?.close()

async function open(index: number) {
  selected.value = index
  await nextTick()
  if (panel.value?.open) {
    title.value?.focus({ preventScroll: true })
    // The sheet stays in place, so a short fade tells that the project changed.
    content.value?.animate({ opacity: [0, 1] }, { duration: 180, easing: 'ease-out' })
  } else {
    openedFrom = index
    panel.value?.showModal()
  }
  content.value?.scrollTo({ top: 0, behavior: 'instant' })
}

/** Open a project and give the page its address. */
function show(index: number) {
  // Next project takes the place of the last one, so a single Back leaves the sheet.
  if (panel.value?.open) history.replaceState(history.state, '', addressOf(index))
  else history.pushState({ fromCard: true }, '', addressOf(index))
  open(index)
}

function focusCard() {
  const card = document.getElementById(projectId(projects[openedFrom]!))
  card?.querySelector('button')?.focus({ preventScroll: true })
}

/** Take the project out of the address once the sheet has closed. */
function clearAddress() {
  // After Back, the address has already changed.
  if (indexOf(location.hash) < 0) return
  if (history.state?.fromCard) return history.back()
  history.replaceState(null, '', '#proyectos')
  focusCard()
}

/** Open or close the sheet to match the address. */
function followAddress() {
  const index = indexOf(location.hash)
  if (index < 0) close()
  else if (!panel.value?.open || index !== selected.value) open(index)
}

// Moving through the history drops the focus after popstate, and hashchange comes next.
function restoreFocus({ oldURL }: HashChangeEvent) {
  const leftProject = indexOf(new URL(oldURL).hash) >= 0 && indexOf(location.hash) < 0
  if (leftProject) focusCard()
}

onMounted(followAddress)
useEventListener(window, 'popstate', followAddress)
useEventListener(window, 'hashchange', restoreFocus)

defineExpose({ show })
</script>
<template>
  <dialog
    ref="panel"
    class="detail overlay-panel"
    aria-labelledby="project-title"
    @click.self="close"
    @close="clearAddress"
  >
    <svg
      class="edge"
      viewBox="0 0 1440 110"
      preserveAspectRatio="none"
      aria-hidden="true"
      @click="close"
    >
      <path fill="var(--ocean)" d="M0 30C240 44 480 24 720 8S1200 20 1440 32V110H0Z" />
      <path fill="var(--foam)" d="M0 40C260 70 460 62 760 36S1240 40 1440 44V110H0Z" />
      <path fill="var(--sand)" d="M0 66C300 60 500 62 760 84S1220 86 1440 62V110H0Z" />
    </svg>
    <div class="sheet">
      <header>
        <span class="micro">Personal projects</span>
        <button type="button" class="pressable" autofocus @click="close">
          Close
          <kbd class="micro" aria-hidden="true">Esc</kbd>
          <UiCross class="cross" />
        </button>
      </header>
      <div v-if="project" ref="content" class="content">
        <div class="overview">
          <div class="summary">
            <h2 id="project-title" ref="title" tabindex="-1">{{ project.name }}</h2>
            <p>{{ project.summary }}</p>
            <template v-if="project.technologies.length">
              <h3 class="caption micro">Built with</h3>
              <UiTechnologies class="technologies" :names="project.technologies" />
            </template>
            <div v-if="project.site || project.source" class="links">
              <a v-if="project.site" :href="project.site" target="_blank" rel="noopener">
                Visit site
                <span aria-hidden="true">↗</span>
              </a>
              <a v-if="project.source" :href="project.source" target="_blank" rel="noopener">
                Source code
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <img
            v-if="preview"
            :key="project.slug"
            class="preview shoreline"
            :src="preview"
            :alt="'Preview of ' + project.name"
          />
        </div>
        <div v-if="project.highlights.length" class="works">
          <h3>How it works</h3>
          <div class="highlights">
            <div v-for="highlight in project.highlights" :key="highlight.title">
              <h4>{{ highlight.title }}</h4>
              <p>{{ highlight.text }}</p>
            </div>
          </div>
        </div>
        <div v-if="screens.length" class="screens">
          <img
            v-for="{ kind, src, alt } in screens"
            :key="src"
            :class="kind"
            :src="src"
            :alt="alt"
            loading="lazy"
          />
        </div>
        <div class="further">
          <button v-if="projects.length > 1" type="button" class="next" @click="show(nextIndex)">
            <span class="micro">Next project</span>
            <span class="name">
              {{ projects[nextIndex]!.name }}
              <span aria-hidden="true">→</span>
            </span>
          </button>
          <button type="button" class="micro all" @click="close">
            All projects
            <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>
<style scoped>
.detail {
  position: fixed;
  inset: 0;
  flex-direction: column;
  width: 100%;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 28px 0 0;
  overflow: hidden;
  overscroll-behavior: contain;
  color: var(--deep);
  background: none;
  /* The sheet rises like a tide and sinks when it closes. */
  --away: 0 100%;
  --arrive: 420ms;
  --leave: 240ms;
}
.detail[open] {
  display: flex;
}
.detail::backdrop {
  background: --alpha(var(--abyss) / 60%);
}
.edge {
  flex: none;
  width: 100%;
  height: clamp(44px, 6vw, 96px);
  /* Cover the seam with the sheet at fractional sizes. */
  margin-bottom: -1px;
}
.sheet {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  background: linear-gradient(var(--sand), var(--shell) 50%, var(--foam));
}
header,
.content {
  padding-inline: var(--spacing-gutter);
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-block: 6px 14px;
}
header button {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  font-size: 1.125rem;
  letter-spacing: -0.02em;
}
kbd {
  padding: 5px 9px;
  border: 1px solid currentColor;
  border-radius: 4px;
}
.cross {
  display: none;
}
.content {
  flex: 1;
  min-height: 0;
  padding-block: 8px 44px;
  overflow-y: auto;
  overscroll-behavior: contain;
  overflow-wrap: anywhere;
}
.overview {
  display: grid;
  grid-template-columns: 464fr 800fr;
  gap: 4.44vw;
  align-items: start;
}
.summary > p {
  margin-top: 24px;
  font-size: clamp(1.125rem, 1.6vw, 2.125rem);
  line-height: 1.38;
  letter-spacing: -0.02em;
}
.summary h3 {
  margin-top: 36px;
  opacity: 0.75;
}
.technologies {
  margin-top: 8px;
  font-size: 0.8125rem;
  line-height: 1.75;
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 32px;
  margin-top: 22px;
  font-size: clamp(1.125rem, 1.53vw, 1.875rem);
  font-weight: 500;
  letter-spacing: -0.02em;
}
.links a {
  padding-block: 9px;
}
.preview {
  width: 100%;
  aspect-ratio: 800/510;
  object-fit: cover;
  object-position: top;
  --cut: 7%;
}
.works {
  display: grid;
  grid-template-columns: 1fr 45.4%;
  margin-top: clamp(64px, 7.8vw, 150px);
}
.works h3,
.name {
  font-size: clamp(2rem, 3.4vw, 4.5rem);
  line-height: 1.1;
}
.highlights {
  display: grid;
  gap: clamp(28px, 3vw, 60px);
}
h4 {
  font-size: clamp(1.375rem, 2.05vw, 2.75rem);
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.04em;
}
.highlights p {
  margin-top: 10px;
  font-size: clamp(1.0625rem, 1.46vw, 1.875rem);
  line-height: 1.4;
  letter-spacing: -0.02em;
}
.screens {
  display: flex;
  gap: 2.2vw;
  align-items: flex-start;
  margin-top: clamp(64px, 7.8vw, 150px);
}
.screens img {
  flex: 1006 0 0;
  min-width: 0;
  aspect-ratio: 1006/628;
  object-fit: cover;
  object-position: top;
}
.screens .mobile {
  flex-grow: 290;
  max-width: 420px;
  aspect-ratio: 290/628;
}
.further {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-top: clamp(64px, 7.8vw, 150px);
  padding-top: 28px;
  border-top: 1px solid --alpha(var(--deep) / 25%);
}
.next {
  /* A long project name may take two lines. */
  white-space: normal;
  text-align: left;
}
.name {
  display: block;
  margin-top: 8px;
  font-family: var(--font-mono);
  letter-spacing: -0.05em;
}
.name span {
  display: inline-block;
  transition: transform 0.2s var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .next:hover .name span {
    transform: translateX(6px);
  }
}
.all {
  margin-left: auto;
  padding-block: 14px;
}
@media (width<900px) {
  kbd {
    display: none;
  }
  .cross {
    display: block;
  }
  .overview,
  .works {
    display: flex;
    flex-direction: column;
    gap: 28px;
  }
  .preview {
    order: -1;
  }
  .screens {
    flex-direction: column;
    gap: 22px;
  }
  .screens img {
    flex: none;
    width: 100%;
  }
  .screens .mobile {
    width: 70%;
  }
}
</style>
