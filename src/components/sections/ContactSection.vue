<script setup lang="ts">
import { email } from '@/data/portfolio'
import UiActionPill from '@/components/ui/UiActionPill.vue'

function compose(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return
  const data = new FormData(event.currentTarget)
  const body = Array.from(data, ([key, value]) => `${key}: ${value}`).join('\n')
  location.href = `mailto:${email}?subject=Project&body=${encodeURIComponent(body)}`
}
</script>

<template>
  <section id="contacto" class="wrap flex flex-col items-center justify-center min-h-svh py-24">
    <h2 class="heading text-[17vw] desk:text-[min(13.13vw,21svh)] tracking-[-.055em] -mb-[.32em]">
      Contact
    </h2>
    <form
      v-if="email"
      class="glass bg-icy-aqua/40 w-full max-w-[760px] grid sm:grid-cols-2 gap-3 p-6"
      @submit.prevent="compose"
    >
      <h3 class="col-span-full font-display text-2xl tracking-tight">Get in touch</h3>
      <label>
        Name *
        <input name="Name" required autocomplete="name" placeholder="Your name" />
      </label>
      <label>
        Email *
        <input
          type="email"
          name="Email"
          required
          autocomplete="email"
          placeholder="you@company.com"
        />
      </label>
      <label class="col-span-full">
        Message *
        <textarea required name="Details" rows="2" placeholder="How can I help?"></textarea>
      </label>
      <UiActionPill type="submit" class="col-span-full justify-center bg-icy-aqua">
        Draft email
      </UiActionPill>
      <p class="caption col-span-full text-[11px] text-accent">
        This opens a draft in your email app.
      </p>
    </form>
    <p v-else class="mt-12">Contact details coming soon</p>
  </section>
</template>

<style scoped>
@reference "../../assets/main.css";
label {
  @apply caption text-[11.5px] min-w-0;
}
input,
textarea {
  @apply block w-full mt-1 rounded-xl border border-blue-slate/75 bg-paper placeholder:text-blue-slate py-3 px-4 text-[13px] uppercase placeholder:uppercase;
}
</style>
