<script setup lang="ts">
import { computed, ref, type CSSProperties } from 'vue'
import { experience } from '@/data/portfolio'
import ChapterNav from '@/components/ui/ChapterNav.vue'
import MountainScene from '@/components/ui/MountainScene.vue'
import ExperienceTrail from './ExperienceTrail.vue'
const props = defineProps<{
  pinned: boolean
  camera: CSSProperties
  selected: number
  mobile: boolean
}>()
const emit = defineEmits<{ select: [index: number] }>()
const manual = ref(0)
const current = computed(() => (props.pinned ? props.selected : manual.value))
const job = computed(() => experience[current.value]!)
function select(i: number) {
  manual.value = i
  if (props.pinned) emit('select', i)
}
</script>
<template>
  <section class="panel career" aria-label="Experience">
    <MountainScene v-if="!pinned" :mobile="mobile" />
    <ChapterNav label="04 Career" href="#habilidades" next="Skills ↓" />
    <h2 class="signature">Experience</h2>
    <div class="hint micro">
      <span>{{ mobile ? 'Tap' : 'Select' }} a year to explore</span>
      <button v-if="pinned && current !== 0" type="button" class="text-icy-aqua" @click="select(0)">
        Latest ↑
      </button>
      <a href="#contacto" class="text-powder-blush">Next commit? ↗</a>
    </div>
    <div aria-live="polite" class="job">
      <article :key="job.company">
        <div class="micro text-icy-aqua">{{ job.period }}&emsp; /&emsp; {{ job.commitLabel }}</div>
        <h3 :class="{ long: job.company.length > 18 }">{{ job.company }}</h3>
        <p>{{ job.role }}</p>
        <p>{{ job.description }}</p>
      </article>
    </div>
    <ExperienceTrail :style="camera" :mobile="mobile" :active="current" @select="select" />
    <ol v-if="!pinned" class="sr-only">
      <li v-for="e in experience" :key="e.company">
        {{ e.period }} · {{ e.company }} · {{ e.role }}. {{ e.description }}
      </li>
    </ol>
  </section>
</template>
<style scoped>
h2,
.job,
.hint {
  position: absolute;
}
h2 {
  top: 12%;
  left: 3.5%;
  font-size: min(7.64vw, 13svh);
}
.hint {
  top: 26%;
  left: var(--spacing-gutter);
  display: grid;
  justify-items: start;
  gap: 6px;
}
.hint > * {
  padding-block: 10px;
  text-transform: uppercase;
}
.job {
  top: 12.45%;
  left: 54.17%;
  width: 41%;
  font-size: clamp(17px, min(1.53vw, 2.5svh), 26px);
  letter-spacing: -0.02em;
  line-height: 1.24;
}
article {
  display: grid;
  gap: 11px;
  animation: settle 0.42s var(--ease-out);
}
h3 {
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 1.1;
  font-size: min(4vw, 6.4svh);
}
h3.long {
  font-size: min(3.2vw, 5.6svh);
}
article p:last-child {
  font-size: 0.91em;
  line-height: 1.4;
  font-weight: 400;
  color: #d8d9d4;
}
@media (width<900px) {
  h2 {
    top: 10.55%;
    left: 5%;
    font-size: min(16.66vw, 8svh);
  }
  .job {
    top: 23.34%;
    left: var(--spacing-gutter);
    width: calc(100% - 2 * var(--spacing-gutter));
    font-size: 17px;
  }
  .job .micro,
  .hint {
    font-size: clamp(9px, 2.45vw, 11px);
  }
  h3 {
    font-size: 40px;
  }
  h3.long {
    font-size: clamp(25px, 7.8vw, 33px);
  }
  .hint {
    top: 50%;
    right: var(--spacing-gutter);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 4px;
  }
}
@media (width<900px) and (height<790px) {
  .job {
    top: 22%;
    font-size: 15px;
  }
  article {
    gap: 7px;
  }
  h3 {
    font-size: 32px;
  }
  article p:last-child {
    font-size: 15px;
  }
}
</style>
