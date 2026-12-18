# 🎯 Data: Use the same experience data for the trail and cards

## 💡 Convention

Store each milestone’s name, period, and commit label in its data entry. Derive the trail marker’s year and accessible name from that entry.

## 🏆 Benefits

- Keeps the name and year consistent across the trail and card.
- Keeps each commit label attached to its milestone when the list is reordered.
- Lets you update each career milestone in one place.

## 👀 Examples

### ✅ Good: Derive the year displayed on the trail

```ts
const startYears = experience.map(({ period }) => period.match(/\d{4}/)?.[0])
```

### ❌ Bad: Repeat the name and year in the trail markup

```html
<button aria-label="IES Saladillo, tying my boots before the climb">
  <span>2018</span>
</button>
```

## 🧐 Real world examples

- [`portfolio.ts`](../src/data/portfolio.ts).
- [`ExperienceTrail.vue`](../src/components/sections/ExperienceTrail.vue).
- [`ProcessSection.vue`](../src/components/sections/ProcessSection.vue).

## 🔗 Related agreements

- [Share geometry and state within each scroll scene](share-geometry-and-state-within-each-scroll-scene.md).
