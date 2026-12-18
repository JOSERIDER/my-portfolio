<script setup lang="ts">
import { ref } from 'vue'
import UiCvLink from '@/components/ui/UiCvLink.vue'
import { email, experience, profile, profiles } from '@/data/portfolio'

const panel = ref<HTMLDialogElement>()
const jobs = experience
  .filter((entry) => !entry.education)
  .map(({ company, period }) => {
    const [start, end = 'Now'] = period.match(/\d{4}/g) ?? []
    return { company, years: `${start} – ${end}` }
  })
const links = [...profiles, { name: 'Email', url: email && `mailto:${email}` }]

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
    class="overview fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[460px] max-w-full overflow-y-auto overscroll-contain bg-charcoal text-paper backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
    @click.self="panel?.close()"
    @wheel.stop
    @touchstart.stop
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
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </button>
      </div>
      <h2
        class="font-display text-[clamp(40px,11vw,54px)] font-medium tracking-[-.055em] leading-none"
      >
        Jose Alvarez
      </h2>
      <p class="mt-1 font-sans text-xl text-powder-blush">{{ profile.role }}</p>
      <p class="mt-3 flex items-center gap-2 text-xs text-icy-aqua">
        <span class="size-2 rounded-full bg-current"></span>
        Open to opportunities
      </p>
      <dl class="my-6 grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 text-sm">
        <dt class="caption text-light-blue">Location</dt>
        <dd>{{ profile.location }}</dd>
        <dt class="caption text-light-blue">Experience</dt>
        <dd>{{ profile.years }} years</dd>
        <dt class="caption text-light-blue">Currently</dt>
        <dd>{{ jobs[0]?.company }}</dd>
      </dl>
      <section>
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
      <section>
        <h3 class="caption mb-3 text-light-blue">Experience</h3>
        <ol class="space-y-2">
          <li
            v-for="job in jobs"
            :key="job.company"
            class="flex items-baseline justify-between gap-2"
          >
            <span class="font-sans font-medium">{{ job.company }}</span>
            <span class="text-xs whitespace-nowrap text-paper/80">{{ job.years }}</span>
          </li>
        </ol>
      </section>
      <UiCvLink
        class="flex h-12 items-center justify-center gap-3 rounded-full bg-icy-aqua text-charcoal focus-visible:outline-paper font-sans font-medium"
      />
      <div class="mt-3 flex flex-wrap justify-between font-sans text-sm">
        <component
          :is="link.url ? 'a' : 'span'"
          v-for="link in links"
          :key="link.name"
          :href="link.url || undefined"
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
  border-top: 1px solid var(--color-blue-slate);
  padding-block: 20px;
}
@media (prefers-reduced-motion: no-preference) {
  .overview[open] {
    animation: enter 280ms var(--ease-out);
  }
  @keyframes enter {
    from {
      transform: translateX(100%);
    }
  }
}
</style>
