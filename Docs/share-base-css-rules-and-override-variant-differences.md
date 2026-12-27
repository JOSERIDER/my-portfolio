# 🎯 CSS: Share base CSS rules and override variant differences

## 💡 Convention

Declare shared styles in the base class and override only the properties that vary. Combine media queries with identical declarations when their cascade order permits it.

## 🏆 Benefits

- Applies changes to a shared image or position across variants.
- Makes the differences between scenes easy to spot.
- Reduces repetition while preserving the visual composition.

## 👀 Examples

### ✅ Good: Share the image and set a different gradient

```css
.sky {
  --sky-gradient: linear-gradient(#0b192e, #ffb490);
  background:
    var(--sky-gradient),
    url('@/assets/contours/sierraLastLight.svg') center/cover;
}

.sunrise .sky {
  --sky-gradient: linear-gradient(#193754, #ffbf97);
}
```

### ❌ Bad: Repeat the image and its position to change the gradient

```css
.sky {
  background:
    linear-gradient(#0b192e, #ffb490),
    url('@/assets/contours/sierraLastLight.svg') center/cover;
}

.sunrise .sky {
  background:
    linear-gradient(#193754, #ffbf97),
    url('@/assets/contours/sierraLastLight.svg') center/cover;
}
```

## 🧐 Real world examples

- [`IntroSection.vue`](../src/components/sections/IntroSection.vue).

## ☝️ Exceptional cases: When to not take into account this convention

- Keep rules separate when grouping them would change which declaration wins in the cascade.

### 🥽 Example of exceptional case

Two queries overlap at some viewport sizes and a rule between them sets the same property. Preserve the order or check the computed style before combining the queries.

## 🔗 Related agreements

- [Check references before removing unused code](check-references-before-removing-unused-code.md).
