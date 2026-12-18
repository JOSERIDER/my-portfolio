<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { contactFormEndpoint, contactSocials, email } from '@/data/portfolio'
import UiActionPill from '@/components/ui/UiActionPill.vue'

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
  <section aria-labelledby="contact-title" class="contact relative">
    <h2 id="contact-title" class="caption flex items-center gap-3 text-icy-aqua">
      <span class="size-2 rounded-full bg-powder-blush"></span>
      Contact
    </h2>
    <p class="headline font-display font-medium">
      Every summit
      <br />
      is a new beginning.
    </p>
    <form
      ref="form"
      class="grid grid-cols-2 gap-x-6"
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
    <nav v-if="contactSocials.length" aria-label="Social profiles" class="flex flex-wrap gap-7">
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
  width: min(46vw, 590px);
}
.headline {
  font-size: clamp(36px, min(4.65vw, 7.6svh), 64px);
  line-height: 0.97;
  letter-spacing: -0.05em;
  margin-top: 16px;
}
form {
  margin-block: clamp(24px, 4svh, 48px) 14px;
  row-gap: clamp(20px, 3svh, 36px);
}
label {
  @apply font-sans text-sm min-w-0 text-paper/85;
}
label:focus-within {
  color: var(--color-icy-aqua);
}
input,
textarea {
  @apply block w-full min-w-0 bg-transparent border-b border-paper/50 text-paper text-base py-2 rounded-none focus:border-icy-aqua;
}
textarea {
  resize: vertical;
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
@media (width<800px) {
  .contact {
    width: 100%;
  }
  .headline {
    font-size: clamp(27px, 7.9vw, 44px);
    margin-top: 10px;
  }
  form {
    margin-block: clamp(134px, 23svh, 200px) 6px;
    column-gap: 18px;
    row-gap: 14px;
  }
}
</style>
