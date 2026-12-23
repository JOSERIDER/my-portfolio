<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { skills } from '@/data/portfolio'
import ReliefScene from '@/components/ui/ReliefScene.vue'
import { smooth } from '@/utils/scenery'

// Scroll for each category and for the whole stage, in svh. During the last 100,
// Contact rises in front of the mountains.
const pace = 55
const run = 300
const plain = ref(false)
const title = useTemplateRef('title')
const list = useTemplateRef('list')

// Keep the label of the category in step with the words that rise from the sea.
function label(position: number) {
  const groups = Array.from(list.value?.children ?? []) as HTMLElement[]
  if (position < 0) {
    for (const el of [title.value, ...groups]) el?.removeAttribute('style')
    return
  }
  title.value!.style.opacity = String(1 - smooth((position - groups.length + 0.45) / 0.2))
  groups.forEach((group, i) => {
    const enter = i ? smooth((position - i + 0.22) / 0.18) : 1
    group.style.opacity = String(enter * (1 - smooth((position - i - 0.55) / 0.18)))
  })
}
// Without WebGL, the section is the same static list as with reduced motion.
function settle() {
  label(-1)
  plain.value = true
}
</script>
<template>
  <section class="panel pinned toolkit" :class="{ plain }" aria-labelledby="skills-title">
    <div class="expedition">
      <ReliefScene
        v-if="!plain"
        class="relief"
        :groups="skills.map((group) => group.technologies)"
        :pace="pace"
        :run="run"
        @move="label"
        @fail="settle"
      />
      <h2 id="skills-title" ref="title">Technical skills</h2>
      <ul ref="list" class="groups">
        <li v-for="group in skills" :key="group.category">
          <h3>{{ group.category }}</h3>
          <p class="names">{{ group.technologies.join(' / ') }}</p>
        </li>
      </ul>
    </div>
    <div class="distance" :style="{ height: run + 'svh' }"></div>
  </section>
</template>
<style scoped>
.expedition {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 1fr 45.4%;
  min-height: max(710px, 65.97vw);
  padding: 6.67vw var(--spacing-gutter) 15vw;
  color: #faf6ee;
  background: linear-gradient(var(--deep), #20211f);
}
.relief {
  display: none;
}
.distance {
  display: none;
}
h2 {
  margin-left: -0.42vw;
}
.groups {
  padding-top: 0.9vw;
}
.groups > li {
  min-height: max(110px, 10.76vw);
}
h3 {
  font-size: clamp(28px, 2.99vw, 65px);
  line-height: 1.2;
}
.names {
  margin-top: 0.83vw;
  font-size: clamp(16px, 1.46vw, 30px);
  letter-spacing: -0.01em;
  color: var(--foam);
}
@media (width<900px) {
  .expedition {
    display: block;
    padding-block: 64px 206px;
  }
  .groups {
    margin-top: 42px;
  }
}
/* The stage holds still while the words rise from the sea and a wave replaces them. */
@media (prefers-reduced-motion: no-preference) {
  .toolkit:not(.plain) {
    /* Moving text is a poor anchor when the browser restores the scroll position. */
    overflow-anchor: none;
    .distance,
    .relief {
      display: block;
    }
    .expedition {
      position: sticky;
      top: 0;
      height: 100svh;
      min-height: 440px;
      padding-block: 9svh 0;
      background: var(--deep);
    }
    .relief {
      position: absolute;
      inset: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
    }
    .groups {
      margin: 0;
      padding: 0;
    }
    .groups > li {
      position: absolute;
      inset: 0 0 auto;
      display: grid;
      grid-template-columns: 1fr 45.4%;
      min-height: 0;
      padding: 9svh var(--spacing-gutter) 0;
      opacity: 0;
    }
    .groups > li:first-child {
      opacity: 1;
    }
    h3 {
      grid-column: 2;
      font-size: clamp(30px, 4.17vw, 96px);
      line-height: 1;
      color: var(--ocean);
      /* Share the baseline of the title. */
      padding-top: calc((var(--title-size) - 1em) * 0.86);
    }
    /* The relief shows the same words. */
    .names {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    @media (width<900px) and (min-aspect-ratio: 1) {
      .expedition {
        --title-size: clamp(30px, 5vw, 44px);
      }
    }
    @media (width<900px) and (max-aspect-ratio: 1) {
      .groups > li {
        display: block;
      }
      h3 {
        padding-top: calc(var(--title-size) + 14px);
      }
    }
  }
}
</style>
