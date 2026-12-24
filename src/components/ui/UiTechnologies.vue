<script setup lang="ts">
defineProps<{ names: string[] }>()
</script>
<template>
  <ul class="micro">
    <li v-for="name in names" :key="name">{{ name }}</li>
  </ul>
</template>
<style scoped>
ul {
  display: flex;
  flex-wrap: wrap;
}
li {
  white-space: nowrap;
}
li:not(:last-child)::after {
  content: '/';
  /* Leave the separator out of the text that screen readers announce. */
  content: '/' / '';
  margin-inline: 1.2em;
}
</style>
