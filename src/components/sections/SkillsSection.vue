<script setup lang="ts">
import { ref } from 'vue'
import ChapterNav from '@/components/ui/ChapterNav.vue'
import MountainScene from '@/components/ui/MountainScene.vue'
import { skills } from '@/data/portfolio'
import { numberLabel } from '@/utils/formatting'
defineProps<{ mobile: boolean; pinned: boolean }>()
const active = defineModel<number>({ required: true })
const chosen = ref(-1)
function choose(i: number) {
  chosen.value = chosen.value === i ? -1 : i
  active.value = chosen.value
}
</script>
<template>
  <section class="panel toolkit" aria-label="Technical skills">
    <MountainScene v-if="!pinned" :mobile="mobile" :phase="1" :active="active" />
    <ChapterNav label="05 Toolkit" href="#contacto" next="Contact ↓" />
    <h2 class="signature">Technical skills</h2>
    <div class="index" @pointerleave="active = chosen" @focusout="active = chosen">
      <button
        v-for="(group, i) in skills"
        :key="group.category"
        type="button"
        :aria-pressed="chosen === i"
        @pointerenter="$event.pointerType === 'mouse' && (active = i)"
        @focus="active = i"
        @click="choose(i)"
      >
        <span class="micro">{{ numberLabel(i) }}</span>
        <span>
          <strong :class="{ signature: active === i }">{{ group.category }}</strong>
          <span class="tools">{{ group.technologies.join(' / ') }}</span>
        </span>
        <span aria-hidden="true">{{ mobile ? (chosen === i ? '−' : '+') : '↗' }}</span>
      </button>
    </div>
  </section>
</template>
<style scoped>
h2 {
  position: absolute;
  top: 12%;
  left: 3.5%;
  font-size: min(6.88vw, 11.3svh);
}
.index {
  position: absolute;
  top: 31.67%;
  height: 57.78%;
  left: var(--spacing-gutter);
  width: 40.6%;
  display: grid;
  grid-template-rows: repeat(4, 1fr);
  border-bottom: 1px solid var(--rule);
}
button {
  display: grid;
  grid-template-columns: 9% auto 8%;
  border-top: 1px solid var(--rule);
  text-align: left;
  align-items: center;
}
button .micro {
  color: var(--color-powder-blush);
}
button:nth-child(2) .micro {
  color: var(--color-vanilla-cream);
}
button:nth-child(3) .micro {
  color: var(--color-icy-aqua);
}
button:nth-child(4) .micro {
  color: var(--color-light-blue);
}
strong {
  font-size: clamp(28px, min(2.92vw, 5svh), 48px);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 1.1;
}
.tools {
  display: block;
  color: #d1d2cd;
  font-size: clamp(13px, 1.3vw, 20px);
  letter-spacing: -0.02em;
  word-spacing: 0.28em;
  margin-top: 8px;
  line-height: 1.3;
}
button > span:last-child {
  font-size: 24px;
  text-align: right;
  padding-right: 8px;
}
@media (width<900px) {
  h2 {
    top: 10.4%;
    left: 5%;
    font-size: min(13.6vw, 7.5svh);
  }
  .index {
    top: 60.54%;
    height: 38.39%;
    width: auto;
    right: var(--spacing-gutter);
  }
  strong {
    font-size: 24px;
  }
  .tools {
    font-size: clamp(11px, 3.3vw, 15px);
    word-spacing: 0.2em;
  }
}
</style>
