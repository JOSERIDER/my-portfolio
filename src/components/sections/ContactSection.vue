<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { contactFormEndpoint, contactSocials, email } from '@/data/portfolio'
import UiActionPill from '@/components/ui/UiActionPill.vue'

defineProps<{ mobile: boolean }>()
const name = ref('')
const address = ref('')
const message = ref('')
const state = ref<'idle' | 'sending' | 'delivered' | 'copied' | 'error'>('idle')
const form = useTemplateRef<HTMLFormElement>('form')

const action = computed(() => {
  if (state.value === 'sending') return 'Working…'
  if (state.value === 'delivered') return 'Message delivered.'
  if (contactFormEndpoint) return 'Send message'
  return email ? 'Open email draft' : 'Copy message'
})

async function submit() {
  if (!form.value || state.value === 'sending' || state.value === 'delivered') return
  const body = `Name: ${name.value}\nEmail: ${address.value}\n\n${message.value}`
  if (!contactFormEndpoint && email) {
    window.location.href = `mailto:${email}?subject=Portfolio%20inquiry&body=${encodeURIComponent(body)}`
    return
  }
  state.value = 'sending'
  try {
    if (!contactFormEndpoint) {
      await navigator.clipboard.writeText(body)
      state.value = 'copied'
      return
    }
    const fields = new URLSearchParams()
    new FormData(form.value).forEach((value, key) =>
      fields.append(key, String(value).replace(/\r?\n/g, '\r\n')),
    )
    const result = await fetch(contactFormEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: fields,
      signal: AbortSignal.timeout(20000),
    })
    if (!result.ok) throw new Error('Unconfirmed submission')
    if (result.headers.get('content-type')?.includes('application/json')) {
      const confirmation = await result.json()
      if (confirmation?.success === false || confirmation?.error)
        throw new Error('Submission rejected')
    }
    state.value = 'delivered'
  } catch {
    state.value = 'error'
  }
}
</script>

<template>
  <section aria-label="Contact" class="contact relative">
    <div class="invitation">
      <span v-if="!mobile" class="micro">Algeciras, Spain</span>
      <h2 class="signature">Let’s talk.</h2>
      <p>
        Have a project in mind or a trail to recommend?
        <br v-if="!mobile" />
        I’d love to hear from you.
      </p>
    </div>
    <form
      ref="form"
      class="grid grid-cols-1 desk:grid-cols-2 gap-x-6"
      :aria-busy="state === 'sending'"
      @submit.prevent="submit"
      @input="state = 'idle'"
    >
      <label>
        Name
        <input
          v-model="name"
          name="name"
          required
          autocomplete="name"
          :readonly="state === 'sending'"
        />
      </label>
      <label>
        Email
        <input
          v-model="address"
          name="email"
          type="email"
          required
          autocomplete="email"
          :readonly="state === 'sending'"
        />
      </label>
      <label class="col-span-full">
        Message
        <textarea
          v-model="message"
          name="message"
          rows="2"
          required
          :readonly="state === 'sending'"
        ></textarea>
      </label>
      <div class="col-span-full flex items-center flex-wrap gap-3">
        <UiActionPill
          type="submit"
          class="send"
          :disabled="state === 'sending' || state === 'delivered'"
        >
          {{ action }}
        </UiActionPill>
        <p class="status font-sans text-sm" role="status">
          <template v-if="state === 'delivered'">
            Thanks for reaching out. See you on the trail.
          </template>
          <template v-else-if="state === 'error'">
            {{
              contactFormEndpoint
                ? 'I couldn’t confirm delivery.'
                : 'Unable to copy. Select the text to copy it manually.'
            }}
            <a v-if="email" :href="'mailto:' + email" class="underline">Email me directly</a>
          </template>
          <template v-else-if="state === 'copied'">
            Copied to clipboard. No message was sent.
          </template>
          <template v-else-if="!contactFormEndpoint">
            {{ email ? 'Opens in your email app.' : 'Direct delivery isn’t available yet.' }}
          </template>
        </p>
      </div>
    </form>
    <nav
      v-if="contactSocials.length"
      aria-label="Social profiles"
      class="social flex flex-wrap gap-7"
    >
      <a
        v-for="profile in contactSocials"
        :key="profile.name"
        :href="profile.url"
        target="_blank"
        rel="noopener noreferrer"
        class="caption inline-flex min-h-11 items-center gap-2 hover:text-icy-aqua"
      >
        {{ profile.name }}
        <span aria-hidden="true" class="text-powder-blush text-lg">↗</span>
      </a>
    </nav>
  </section>
</template>

<style scoped>
@reference "../../assets/main.css";
.contact {
  display: grid;
  grid-template-columns: 48% 44.4%;
  justify-content: space-between;
  margin: 16.8svh var(--spacing-gutter) 0;
}
.invitation {
  display: grid;
  gap: 22px;
  align-content: start;
}
h2 {
  font-size: min(9.16vw, 15svh);
  letter-spacing: -0.08em;
}
.invitation p {
  font-size: clamp(16px, min(1.53vw, 2.6svh), 24px);
  line-height: 1.38;
  letter-spacing: -0.02em;
}
form {
  row-gap: 22px;
}
.social {
  margin-top: 8px;
}
label {
  @apply font-sans text-sm min-w-0 text-paper/85;
}
label:focus-within {
  color: var(--color-icy-aqua);
}
input,
textarea {
  @apply block w-full min-w-0 bg-transparent border-b border-paper/50 text-paper text-[16px] py-2 rounded-none focus:border-icy-aqua;
}
textarea {
  resize: none;
}
.send {
  background: var(--color-powder-blush);
  height: 46px;
  padding-inline: 22px 8px;
}
.send:hover {
  background: var(--color-vanilla-cream);
}
.status {
  flex: 1 1 160px;
  color: var(--color-icy-aqua);
}
.status:empty {
  display: none;
}

@media (width<900px) {
  .contact {
    display: block;
    margin-top: max(140px, 17svh);
  }
  h2 {
    font-size: min(19.48vw, 10svh);
  }
  .invitation {
    gap: 10px;
  }
  .invitation p {
    font-size: 17px;
  }
  form {
    margin-top: 18px;
    row-gap: 9px;
  }
  input,
  textarea {
    padding-block: 5px;
  }
  .status {
    flex-basis: 100%;
    font-size: 12px;
  }
  .social {
    margin-top: 0;
  }
  .social a {
    font-size: 11px;
  }
}
@media (width<900px) and (height<790px) {
  .contact {
    margin-top: 16svh;
  }
  h2 {
    font-size: 54px;
  }
  .invitation p {
    font-size: 15px;
  }
  form {
    margin-top: 10px;
    row-gap: 5px;
  }
  input,
  textarea {
    padding-block: 2px;
  }
}
</style>
