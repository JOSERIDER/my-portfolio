<script setup lang="ts">
defineProps<{ label: string; href: string; next: string }>()
</script>
<template>
  <nav class="chapter micro">
    <span aria-current="location">
      <span class="text-powder-blush">{{ label.slice(0, 2) }}</span>
      &emsp;/&emsp;{{ label.slice(3) }}
    </span>
    <a :href="href">{{ next }}</a>
  </nav>
</template>
