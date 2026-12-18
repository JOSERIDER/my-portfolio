<script setup lang="ts">
import UiScrollScene from '@/components/ui/UiScrollScene.vue'
import ExperienceTrail from './ExperienceTrail.vue'
import { experience } from '@/data/portfolio'
import { numberLabel } from '@/utils/formatting'

const count = experience.length
const stops = experience.map((_, i) => i / Math.max(1, count - 1))

function activeStep(progress: number) {
  return Math.round(progress * (count - 1))
}

function select(index: number) {
  const section = document.getElementById('proceso')
  const stage = section?.firstElementChild
  if (!section || !stage) return
  const distance = section.offsetHeight - stage.clientHeight
  window.scrollBy({ top: section.getBoundingClientRect().top + distance * (stops[index] ?? 0) })
}
</script>

<template>
  <UiScrollScene
    id="proceso"
    v-slot="{ progress }"
    class="relative -mt-[100svh] bg-paper"
    :stops="stops"
    :height="100 + (count - 1) * 50 + 'svh'"
  >
    <div class="wrap expedition">
      <div class="intro">
        <h2 class="caption text-accent">Experience</h2>
        <p class="motto font-display font-medium tracking-tight">Still climbing.</p>
        <p class="lead font-sans">
          Every commit has brought me here.
          <br />
          There's still so much to explore.
        </p>
      </div>
      <ExperienceTrail
        class="terrain"
        :progress="progress"
        :active="activeStep(progress)"
        @select="select"
      />
      <ol aria-live="polite">
        <li
          v-for="(job, i) in experience"
          :key="job.company"
          :aria-current="activeStep(progress) === i ? 'step' : undefined"
        >
          <div class="flex items-center gap-4">
            <img
              loading="lazy"
              decoding="async"
              :src="job.image"
              alt=""
              width="58"
              height="58"
              class="rounded-xl"
            />
            <div>
              <div class="flex gap-2 items-center text-accent text-sm mb-1">
                <svg
                  width="16"
                  height="18"
                  viewBox="0 0 16 18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  aria-hidden="true"
                >
                  <circle cx="3" cy="14" r="2" />
                  <circle cx="13" cy="4" r="2" />
                  <path d="M3 12V1m0 11C3 7 13 12 13 6" />
                </svg>
                {{
                  i === 0
                    ? 'HEAD → main'
                    : job.education
                      ? 'git init'
                      : i === count - 2
                        ? 'initial commit'
                        : 'branch / ' + job.company.split(' ')[0]?.toLowerCase()
                }}
              </div>
              <p class="caption">{{ job.period }}</p>
            </div>
          </div>
          <h3 class="font-display font-medium tracking-tight">{{ job.company }}</h3>
          <p class="font-sans font-medium">{{ job.role }}</p>
          <p class="description font-sans text-blue-slate">{{ job.description }}</p>
        </li>
      </ol>
      <div class="controls flex items-center gap-3">
        <button
          aria-label="Newer milestone"
          :disabled="activeStep(progress) === 0"
          @click="select(activeStep(progress) - 1)"
        >
          ←
        </button>
        <button
          aria-label="Older milestone"
          :disabled="activeStep(progress) === count - 1"
          @click="select(activeStep(progress) + 1)"
        >
          →
        </button>
        <div class="ml-3 text-xs">
          {{ numberLabel(activeStep(progress)) }} / {{ numberLabel(count - 1) }}
        </div>
      </div>
    </div>
  </UiScrollScene>
</template>

<style scoped>
.expedition {
  height: 100%;
  display: grid;
  grid-template-columns: 37% 63%;
  align-content: center;
  row-gap: clamp(16px, 4svh, 52px);
}
.motto {
  font-size: clamp(40px, 5.25vw, 80px);
  line-height: 1;
  margin: 8px 0 14px;
}
.lead {
  font-size: clamp(15px, 1.25vw, 18px);
}
.terrain {
  grid-area: 1/2/4/3;
  align-self: center;
}
ol {
  display: grid;
  min-height: 255px;
}
li {
  grid-area: 1/1;
  visibility: hidden;
}
li[aria-current] {
  visibility: visible;
  animation: appear 0.38s var(--ease-out);
}
h3 {
  font-size: clamp(36px, 3.8vw, 60px);
  line-height: 1;
  margin: 24px 0 10px;
}
.description {
  margin-top: 14px;
  max-width: 38ch;
  line-height: 1.55;
}
.controls button {
  width: 44px;
  height: 44px;
  border: 1px solid;
  border-radius: 50%;
  font-size: 22px;
}
.controls button:hover:enabled {
  background: var(--color-icy-aqua);
}
.controls button:disabled {
  opacity: 0.3;
  cursor: default;
}
@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
@media (width<900px) and (orientation: portrait) {
  .expedition {
    grid-template-columns: 100%;
    padding-top: 54px;
    row-gap: clamp(8px, 2svh, 24px);
  }
  .terrain {
    grid-area: auto;
    max-width: min(48svh, calc((100svh - 515px) * 1.33));
    justify-self: center;
  }
  ol {
    min-height: 216px;
  }
  img {
    width: 46px;
  }
  h3 {
    font-size: 32px;
    margin: 12px 0 6px;
  }
  .description {
    margin-top: 8px;
    font-size: 14px;
    max-width: 50ch;
  }
}
@media (height<720px) {
  .expedition {
    row-gap: 8px;
  }
  .terrain {
    max-width: 44svh;
  }
  ol {
    min-height: 0;
  }
}
@media (orientation: landscape) and (height<720px) {
  .expedition {
    grid-template-columns: 46% 54%;
    font-size: 13px;
  }
  .terrain {
    max-width: 110svh;
    justify-self: center;
  }
  .motto,
  h3 {
    font-size: 26px;
  }
  h3,
  .description {
    margin: 6px 0;
  }
  img {
    width: 40px;
  }
}
@media (height<760px) {
  .motto {
    margin: 3px 0;
    font-size: 30px;
  }
  .lead {
    font-size: 13px;
    line-height: 1.35;
  }
}
@media (height<720px) and (orientation: portrait) {
  .terrain {
    max-width: clamp(225px, calc((100svh - 396px) * 1.33), 44svh);
  }
  h3 {
    font-size: 26px;
    margin: 6px 0;
  }
  .description {
    line-height: 1.35;
    margin-top: 4px;
  }
}
@media (height<420px) and (orientation: landscape) {
  .lead {
    font-size: 12px;
  }
  .motto {
    font-size: 24px;
  }
  .intro h2 {
    font-size: 10px;
  }
  .description {
    line-height: 1.3;
  }
}
</style>
