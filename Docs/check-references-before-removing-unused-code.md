# 🎯 Maintenance: Check references before removing unused code

## 💡 Convention

Check whether an entry point, route, stylesheet, or configuration uses the component, asset, or dependency. Remove its unused dependencies and obsolete documentation references as well.

## 🏆 Benefits

- Preserves routes and assets the site still uses.
- Avoids maintaining components that only import one another.
- Keeps documentation and the lockfile aligned with the code.

## 👀 Examples

### ✅ Good: Trace the gallery from the entry point

Check the app mount, routes, and links. If the gallery has no entry point, remove its supporting components, unused data, and route reference in the README.

### ❌ Bad: Assume a linked page is reachable

Keep `WorksPage.vue` because `VideoStack.vue` links to `/trabajos` even though the app never renders `VideoStack.vue`.

## 🧐 Real world examples

- [`src/main.ts`](../src/main.ts).
- [`src/App.vue`](../src/App.vue).
- [`vite.config.ts`](../vite.config.ts).

## ☝️ Exceptional cases: When to not take into account this convention

- A file can have consumers outside the import graph.

### 🥽 Example of exceptional case

A font in `public/fonts/` is served at a public URL and may appear only in an `@font-face` declaration. Check that reference before removing the font.

## 🔗 Related agreements

- [Share base CSS rules and override variant differences](share-base-css-rules-and-override-variant-differences.md).
