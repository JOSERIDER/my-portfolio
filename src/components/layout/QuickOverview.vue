<script setup lang="ts">
import { useTemplateRef } from 'vue'
import UiCross from '@/components/ui/UiCross.vue'
import UiCvLink from '@/components/ui/UiCvLink.vue'
import { emailUrl, experienceYears, jobs, profile, profiles } from '@/data/portfolio'

const panel = useTemplateRef('panel')

/** "Mar 2024 – Present" as "2024 – Now". Periods without a year stay as they are. */
function yearsOf(period: string) {
  const years = period.match(/\d{4}/g)
  if (!years) return period
  const start = years[0]
  const end = /present/i.test(period) ? 'Now' : years.at(-1)
  return start === end ? start : `${start} – ${end}`
}

const career = jobs().map(({ company, period }) => ({ company, years: yearsOf(period) }))
const facts = [
  { name: 'Location', value: profile.location },
  { name: 'Experience', value: experienceYears() },
  { name: 'Currently', value: career[0]?.company },
].filter(({ value }) => value)
const links = [...profiles, { name: 'Email', url: emailUrl }]

function show() {
  panel.value?.showModal()
  panel.value?.scrollTo({ top: 0, behavior: 'instant' })
}

defineExpose({ show })
</script>

<template>
  <dialog
    ref="panel"
    aria-label="Quick overview"
    class="overview overlay-panel fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[460px] max-w-full overflow-y-auto overscroll-contain bg-charcoal text-paper backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
    @click.self="panel?.close()"
  >
    <div class="min-h-full px-[clamp(20px,7vw,36px)] pb-6">
      <div class="sticky top-0 flex items-center justify-between bg-charcoal py-3">
        <span class="caption text-light-blue">Quick overview</span>
        <button
          type="button"
          autofocus
          aria-label="Close overview"
          class="grid size-10 place-items-center rounded-full border border-paper/25 hover:bg-paper/10"
          @click="panel?.close()"
        >
          <UiCross />
        </button>
      </div>
      <h2 class="font-mono text-[clamp(2.5rem,11vw,3.375rem)] tracking-[-.05em] leading-none">
        José Alvarez
      </h2>
      <p class="mt-1 font-sans text-xl text-powder-blush">{{ profile.role }}</p>
      <p class="mt-3 flex items-center gap-2 text-xs text-icy-aqua">
        <span class="size-2 rounded-full bg-current"></span>
        Open to opportunities
      </p>
      <dl class="my-6 grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 text-sm">
        <template v-for="fact in facts" :key="fact.name">
          <dt class="caption text-light-blue">{{ fact.name }}</dt>
          <dd class="wrap-anywhere">{{ fact.value }}</dd>
        </template>
      </dl>
      <section v-if="profile.technologies.length">
        <h3 class="caption mb-3 text-light-blue">Core technologies</h3>
        <ul class="flex flex-wrap gap-2">
          <li
            v-for="tech in profile.technologies"
            :key="tech"
            class="rounded-full border border-paper/25 px-3 py-1 text-xs"
          >
            {{ tech }}
          </li>
        </ul>
      </section>
      <section v-if="career.length">
        <h3 class="caption mb-3 text-light-blue">Experience</h3>
        <ol class="space-y-2">
          <li v-for="(job, i) in career" :key="i" class="flex items-baseline justify-between gap-2">
            <span class="font-sans font-medium wrap-anywhere">{{ job.company }}</span>
            <span class="text-xs whitespace-nowrap text-paper/80">{{ job.years }}</span>
          </li>
        </ol>
      </section>
      <UiCvLink
        class="pressable flex h-12 items-center justify-center gap-3 rounded-full bg-icy-aqua text-charcoal focus-visible:outline-paper font-sans font-medium"
      />
      <div class="mt-3 flex flex-wrap justify-between font-sans text-sm">
        <component
          :is="link.url ? 'a' : 'span'"
          v-for="link in links"
          :key="link.name"
          :href="link.url"
          :class="link.url ? 'hover:text-icy-aqua' : 'opacity-70'"
          class="py-3"
        >
          {{ link.name }}
          <span aria-hidden="true">↗</span>
        </component>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
:global(html:has(.overview[open])) {
  overflow: hidden;
}
section {
  border-top: 1px solid var(--rule);
  padding-block: 20px;
}
.overview {
  --away: 100% 0;
  --arrive: 320ms;
  --leave: 220ms;
}
</style>
