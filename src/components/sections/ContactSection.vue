<script setup lang="ts">
import { contactFormEndpoint, contactSocials, email } from '@/data/portfolio'
import UiActionPill from '@/components/ui/UiActionPill.vue'

function submit(event: SubmitEvent) {
  if (contactFormEndpoint) return

  event.preventDefault()
  const data = new FormData(event.currentTarget as HTMLFormElement)
  const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`
  window.location.href = `mailto:${email}?subject=Portfolio%20inquiry&body=${encodeURIComponent(body)}`
}
</script>

<template>
  <section
    id="contacto"
    aria-labelledby="contact-title"
    class="wrap grid min-h-svh content-center py-24"
  >
    <div
      class="mx-auto grid w-full max-w-[1080px] gap-8 border-t border-paper/25 pt-8 desk:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] desk:gap-16 desk:pt-12"
    >
      <div>
        <h2
          id="contact-title"
          class="font-display text-[clamp(3.75rem,8vw,7.5rem)] leading-[.9] font-medium tracking-[-.065em]"
        >
          Contact
        </h2>
        <nav
          v-if="contactSocials.length"
          aria-label="Social profiles"
          class="mt-6 flex flex-wrap gap-2"
        >
          <a
            v-for="profile in contactSocials"
            :key="profile.name"
            :href="profile.url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-11 items-center gap-3 rounded-full border border-paper/40 px-4 font-sans text-sm font-medium transition-colors hover:border-icy-aqua hover:bg-icy-aqua hover:text-ink"
          >
            {{ profile.name }}
            <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>

      <form
        v-if="contactFormEndpoint || email"
        :action="contactFormEndpoint || undefined"
        method="post"
        class="grid min-w-0 content-start gap-x-4 gap-y-5 sm:grid-cols-2"
        @submit="submit"
      >
        <label>
          Name
          <input name="name" required autocomplete="name" />
        </label>
        <label>
          Email
          <input name="email" type="email" required autocomplete="email" />
        </label>
        <label class="col-span-full">
          Message
          <textarea name="message" rows="5" required></textarea>
        </label>
        <div class="col-span-full flex flex-wrap items-center gap-x-4 gap-y-3">
          <UiActionPill type="submit">
            {{ contactFormEndpoint ? 'Send message' : 'Open email draft' }}
          </UiActionPill>
          <p v-if="!contactFormEndpoint" class="font-sans text-sm text-paper/75">
            Opens in your email app.
          </p>
        </div>
      </form>
      <p v-else class="self-center font-sans text-paper/75">Email contact coming soon.</p>
    </div>
  </section>
</template>

<style scoped>
@reference "../../assets/main.css";

label {
  @apply min-w-0 font-sans text-sm font-medium;
}

input,
textarea {
  @apply mt-2 block w-full rounded-xl border border-paper/40 bg-charcoal px-4 py-3 text-base font-normal;
}
</style>
