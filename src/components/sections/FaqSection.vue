<script setup lang="ts">
import UiAccordionList from '@/components/ui/UiAccordionList.vue'

const questions = [
  {
    question: 'What do you need to get started?',
    category: 'Planning',
    answer:
      'Tell me who will use the site, what they need to do and when you want to launch. Share any designs or existing code you have.',
  },
  {
    question: 'Can you work on an existing app?',
    category: 'Development',
    answer:
      'Yes. I start by reviewing the code and the affected user flows so changes fit your existing components and conventions.',
  },
  {
    question: 'How do you check accessibility?',
    category: 'Accessibility',
    answer:
      'I test keyboard navigation, focus order and form feedback, then check contrast and screen reader labels.',
  },
  {
    question: 'How much will my project cost?',
    category: 'Pricing',
    answer:
      'I base the estimate on the number of screens, interactions and integrations. We agree on the scope and cost before work begins.',
  },
  {
    question: 'What happens at handoff?',
    category: 'Delivery',
    answer:
      'We walk through the finished features together. I share the source code and instructions for running and building the project.',
  },
]
</script>

<template>
  <section id="preguntas" class="wrap pt-[10svh] pb-[18svh]">
    <h2 class="heading desk:ml-[43%] mb-6">FAQ</h2>
    <UiAccordionList :items="questions" />
  </section>
</template>
