<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { contactFormEndpoint, contactSocials, emailUrl, profile } from '@/data/portfolio'
import UiActionPill from '@/components/ui/UiActionPill.vue'
import UiProfileLinks from '@/components/ui/UiProfileLinks.vue'

const dialog = useTemplateRef('dialog')
const form = useTemplateRef('form')
const state = ref<'idle' | 'sending' | 'delivered' | 'copied' | 'error'>('idle')
const sending = computed(() => state.value === 'sending')
const locked = computed(() => sending.value || state.value === 'delivered')

const messageLabel = contactFormEndpoint ? 'Send a message' : 'Write a message'
const submitLabel = computed(() => {
  if (sending.value) return 'Working…'
  if (state.value === 'delivered') return 'Message delivered.'
  return contactFormEndpoint ? 'Send message' : 'Copy message'
})
const status = computed(() => {
  if (state.value === 'delivered') return 'Thanks for writing. See you on the trail.'
  if (state.value === 'copied') return 'Copied, but not sent. Paste it into an email or a chat.'
  if (state.value === 'error')
    return contactFormEndpoint
      ? 'I couldn’t confirm that your message arrived.'
      : 'I couldn’t copy your message. Select the text and copy it yourself.'
  return contactFormEndpoint ? '' : 'Copy your message to send it in another app.'
})

async function copyMessage(fields: FormData) {
  await navigator.clipboard.writeText(
    `Name: ${fields.get('name')}\nEmail: ${fields.get('email')}\n\n${fields.get('message')}`,
  )
}

async function sendMessage(fields: FormData) {
  const body = new URLSearchParams()
  fields.forEach((value, key) => body.append(key, String(value).replace(/\r?\n/g, '\r\n')))
  const response = await fetch(contactFormEndpoint, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body,
    signal: AbortSignal.timeout(20000),
  })
  if (!response.ok) throw new Error('Unconfirmed submission')
  // A JSON answer can still report a rejection.
  if (!response.headers.get('content-type')?.includes('application/json')) return
  const confirmation = await response.json()
  if (confirmation?.success === false || confirmation?.error) throw new Error('Submission rejected')
}

async function submit() {
  if (!form.value || locked.value) return
  const fields = new FormData(form.value)
  state.value = 'sending'
  try {
    if (contactFormEndpoint) {
      await sendMessage(fields)
      state.value = 'delivered'
    } else {
      await copyMessage(fields)
      state.value = 'copied'
    }
  } catch {
    state.value = 'error'
  }
}
</script>

<template>
  <section aria-label="Contact" class="contact relative">
    <div class="invitation">
      <span v-if="profile.location" class="micro">{{ profile.location }}</span>
      <h2 class="signature">Let’s talk.</h2>
      <p>
        Tell me about your project,
        <br />
        or a trail I should run.
      </p>
    </div>
    <div class="options">
      <a v-if="emailUrl" class="primary pressable" :href="emailUrl">
        Email me
        <span aria-hidden="true">↗</span>
      </a>
      <button
        v-if="!emailUrl || contactFormEndpoint"
        :class="{ 'primary pressable': !emailUrl }"
        type="button"
        @click="dialog?.showModal()"
      >
        <template v-if="emailUrl">Contact form</template>
        <template v-else>
          {{ messageLabel }}
          <span aria-hidden="true">↗</span>
        </template>
      </button>
      <nav aria-label="Profile links" class="flex flex-wrap gap-8"><UiProfileLinks /></nav>
    </div>
    <dialog ref="dialog" class="floating-form overlay-panel" aria-label="Contact form">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-2xl">Contact</h3>
        <button
          type="button"
          autofocus
          aria-label="Close form"
          class="p-3"
          @click="dialog?.close()"
        >
          ✕
        </button>
      </div>
      <form
        ref="form"
        class="grid grid-cols-1 desk:grid-cols-2 gap-x-6"
        :aria-busy="sending"
        @submit.prevent="submit"
        @input="state = 'idle'"
      >
        <label>
          Name
          <input name="name" required maxlength="100" autocomplete="name" :readonly="sending" />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            required
            maxlength="254"
            autocomplete="email"
            :readonly="sending"
          />
        </label>
        <label class="col-span-full">
          Message
          <textarea
            name="message"
            rows="2"
            required
            maxlength="5000"
            :readonly="sending"
          ></textarea>
        </label>
        <div class="col-span-full flex items-center flex-wrap gap-3">
          <UiActionPill type="submit" class="send" :disabled="locked">
            {{ submitLabel }}
          </UiActionPill>
          <p class="status font-sans text-sm" role="status">
            <template v-if="status">
              {{ status }}
              <a v-if="state === 'error' && emailUrl" :href="emailUrl" class="underline">
                Email me directly
              </a>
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
          v-for="link in contactSocials"
          :key="link.name"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          class="caption inline-flex min-h-11 items-center gap-2 hover:text-icy-aqua"
        >
          {{ link.name }}
          <span aria-hidden="true" class="text-powder-blush text-lg">↗</span>
        </a>
      </nav>
    </dialog>
  </section>
</template>

<style scoped>
@reference "../../assets/main.css";

.contact {
  display: grid;
  grid-template-columns: 1fr 45.4%;
  margin: 15.56svh var(--spacing-gutter) 0;
}
.invitation {
  display: grid;
  gap: 24px;
  align-content: start;
}
.contact h2 {
  font-size: clamp(3.75rem, 7vw, 9.375rem);
  width: fit-content;
  padding-right: 0.05em;
}
.invitation p,
.options {
  font-size: clamp(1.0625rem, 1.53vw, 1.875rem);
  letter-spacing: -0.02em;
  line-height: 1.38;
}
.options {
  padding-top: 47px;
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 21px;
}
.primary {
  font-size: clamp(2.5rem, 3.89vw, 5rem);
  color: var(--sunset);
  line-height: 1.2;
  letter-spacing: -0.05em;
  font-weight: 500;
  text-align: left;
  /* Large text settings may need two lines. */
  white-space: normal;
  /* Reach 44px on narrow screens without moving the text. */
  padding-block: 4px;
  margin-block: -4px;
}
.floating-form {
  margin: auto;
  padding: clamp(20px, 4vw, 48px);
  background: var(--color-surface);
  color: var(--color-paper);
  border: 1px solid var(--rule);
  border-radius: 16px;
  width: min(92vw, 640px);
  max-height: 90svh;
  overscroll-behavior: contain;
  --shrink: 0.97;
  --veil: 0;
  --arrive: 200ms;
  --leave: 150ms;
}
.floating-form::backdrop {
  background: --alpha(var(--abyss) / 72%);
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
  @apply block w-full min-w-0 bg-transparent border-b border-paper/50 text-paper text-[1rem] py-2 rounded-none focus:border-icy-aqua;
}
/* The message grows with its text, and then scrolls. */
textarea {
  field-sizing: content;
  resize: none;
  min-height: calc(2lh + 16px);
  max-height: 36svh;
}
@supports not (field-sizing: content) {
  textarea {
    resize: vertical;
  }
}
.send {
  background: var(--sunset);
  height: 46px;
  padding-inline: 22px 8px;
}
@media (hover: hover) and (pointer: fine) {
  .options button:hover {
    text-decoration: underline;
  }
  .send:hover {
    background: var(--color-vanilla-cream);
  }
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
    margin-top: 12svh;
  }
  .contact h2 {
    font-size: clamp(2.75rem, 14vw, 5.625rem);
  }
  .invitation {
    gap: 16px;
  }
  .options {
    padding-top: 32px;
    gap: 16px;
  }
  .primary {
    font-size: clamp(1.875rem, 8vw, 2.625rem);
  }
}
</style>
