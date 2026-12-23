# 🎯 Vue: Share geometry and state within each scroll scene

## 💡 Convention

Keep each view timeline on its section. Time the elements of a pinned stage with `.on-pin`, and paint its landscape on a single canvas. Share the selected job between the description and year controls.

## 🏆 Benefits

- Lets the scene markup change independently of its controls.
- Keeps the wave, controls, and visible job in sync.
- Centralizes reduced-motion behavior.
- Keeps text moving on the compositor while the landscape repaints.
- Moves browsers without view timelines with the same keyframes.

## 👀 Examples

### ✅ Good: Share one source of state or progress

#### Selected job

```vue
<ExperienceTrail v-model="selected" />
```

#### Progress of a pinned stage

```vue
<ul class="on-pin" :style="{ '--begin': route.begin, '--end': route.end }"></ul>
```

### ❌ Bad: Infer the scene structure from a section

```ts
const section = document.getElementById('proceso')
const stage = section?.firstElementChild
if (!section || !stage) return
const distance = section.offsetHeight - stage.clientHeight
```

## 🧐 Real world examples

- [`ExperienceTrail.vue`](../src/components/sections/ExperienceTrail.vue).
- [`main.css`](../src/assets/main.css).
- [`ProcessSection.vue`](../src/components/sections/ProcessSection.vue).
- [`SkillsSection.vue`](../src/components/sections/SkillsSection.vue).

## 🔗 Related agreements

- [Use the same experience data for the trail and cards](use-the-same-experience-data-for-the-trail-and-cards.md).
