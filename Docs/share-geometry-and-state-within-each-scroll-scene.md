# 🎯 Vue: Share geometry and state within each scroll scene

## 💡 Convention

Keep the section and sticky stage references inside the scene. Expose scroll progress, the active stop index, and navigation to a stop through the scene slot.

## 🏆 Benefits

- Lets the scene markup change independently of its controls.
- Keeps the trail, counter, and visible card in sync.
- Centralizes the distance calculation and reduced-motion behavior.

## 👀 Examples

### ✅ Good: Use state and navigation from the slot

```vue
<UiScrollScene v-slot="{ progress, stopIndex, scrollToStop }" :stops="stops" height="350svh">
  <ExperienceTrail :progress="progress" :active="stopIndex" @select="scrollToStop" />
</UiScrollScene>
```

### ❌ Bad: Infer the scene structure from a section

```ts
const section = document.getElementById('proceso')
const stage = section?.firstElementChild
if (!section || !stage) return
const distance = section.offsetHeight - stage.clientHeight
```

## 🧐 Real world examples

- [`UiScrollScene.vue`](../src/components/ui/UiScrollScene.vue).
- [`useScrollProgress.ts`](../src/composables/useScrollProgress.ts).
- [`ProcessSection.vue`](../src/components/sections/ProcessSection.vue).

## 🔗 Related agreements

- [Use the same experience data for the trail and cards](use-the-same-experience-data-for-the-trail-and-cards.md).
