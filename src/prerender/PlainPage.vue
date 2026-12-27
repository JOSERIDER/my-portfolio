<script setup lang="ts">
import {
  about,
  contactSocials,
  cvUrl,
  emailUrl,
  experience,
  experienceYears,
  profile,
  socials,
} from '@/data/portfolio'
import { projects } from '@/data/projects'

const links = [
  { name: 'Email', url: emailUrl },
  ...contactSocials,
  ...socials,
  { name: 'Download CV', url: cvUrl },
].filter(({ url }) => url)
</script>
<template>
  <main class="hidden noscript:block mx-auto max-w-3xl space-y-4 px-gutter py-16 [&_a]:underline">
    <h1 class="text-4xl">José Alvarez</h1>
    <p>{{ profile.role }} · {{ profile.location }}</p>
    <p>{{ [profile.technologies.join(', '), experienceYears()].filter(Boolean).join(' · ') }}</p>

    <h2 class="text-2xl">About me</h2>
    <p v-for="text in [...about.summary, ...about.work, ...about.personal]" :key="text">
      {{ text }}
    </p>

    <template v-if="experience.length">
      <h2 class="text-2xl">Experience</h2>
      <article v-for="job in experience" :key="job.company + job.period">
        <h3 class="text-lg">{{ job.role }}, {{ job.company }}</h3>
        <p>{{ job.period }}</p>
        <p>{{ job.description }}</p>
      </article>
    </template>

    <h2 class="text-2xl">Personal projects</h2>
    <article v-for="project in projects" :key="project.slug">
      <h3 class="text-lg">{{ project.name }}</h3>
      <p>{{ project.summary }}</p>
      <p>Built with {{ project.technologies.join(', ') }}</p>
      <template v-for="highlight in project.highlights" :key="highlight.title">
        <h4 class="font-bold">{{ highlight.title }}</h4>
        <p>{{ highlight.text }}</p>
      </template>
      <p v-if="project.site">
        <a :href="project.site">Visit {{ project.name }}</a>
      </p>
      <p v-if="project.source">
        <a :href="project.source">Source code of {{ project.name }}</a>
      </p>
    </article>

    <template v-if="links.length">
      <h2 class="text-2xl">Contact</h2>
      <ul>
        <li v-for="link in links" :key="link.name">
          <a :href="link.url">{{ link.name }}</a>
        </li>
      </ul>
    </template>
  </main>
</template>
