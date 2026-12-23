# 🎯 Accessibility: Use native controls and expose focus and current location

## 💡 Convention

Use links with destinations for navigation and buttons with explicit types for actions. Make the skip-link target focusable and mark the active section link with `aria-current="location"`.

## 🏆 Benefits

- Lets keyboard users jump directly to the main content.
- Announces the active section to screen readers.
- Prevents action buttons from submitting forms unintentionally.

## 👀 Examples

### ✅ Good: Use controls with explicit semantics and state

#### Focusable target

```html
<a href="#main">Skip to content</a>
<main id="main" tabindex="-1"></main>
```

#### Navigation state and action button

```vue
<a :href="'#' + id" :aria-current="active === id ? 'location' : undefined">
  {{ label }}
  <span aria-hidden="true">{{ active === id ? '●' : '' }}</span>
</a>
<button type="button" @click="open = !open">Menu</button>
```

#### Optional link determined by its destination

```vue
<component :is="href ? 'a' : 'span'" :href="href">{{ label }}</component>
```

### ❌ Bad: Leave focus, state, and button type implicit

#### Target with no explicit focus support

```html
<a href="#main">Skip to content</a>
<main id="main"></main>
```

#### State shown only by a symbol and an implicit button type

```vue
<a :href="'#' + id">{{ label }} {{ active === id ? '●' : '' }}</a>
<button @click="open = !open">Menu</button>
```

#### Repeated link condition

```vue
<component :is="isLast ? 'a' : 'span'" :href="isLast ? '#contacto' : undefined">
  {{ label }}
</component>
```

## 🧐 Real world examples

- [`App.vue`](../src/App.vue).
- [`SiteMenu.vue`](../src/components/layout/SiteMenu.vue).
- [`ExperienceTrail.vue`](../src/components/sections/ExperienceTrail.vue).
- [`IntroSection.vue`](../src/components/sections/IntroSection.vue).

## 🔗 Related agreements

- [Share geometry and state within each scroll scene](share-geometry-and-state-within-each-scroll-scene.md).
