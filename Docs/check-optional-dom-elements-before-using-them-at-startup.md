# 🎯 Initialization: Check optional DOM elements before using them at startup

## 💡 Convention

Check that an optional DOM element exists before reading or writing its attributes. Mount Vue outside the conditional block.

## 🏆 Benefits

- Lets Vue mount when the favicon link is absent.
- Accounts for DOM queries returning `null` in TypeScript.
- Keeps optional enhancements from becoming startup dependencies.

## 👀 Examples

### ✅ Good: Update the favicon when its link exists

```ts
const faviconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
if (faviconLink) {
  faviconLink.href = iconUrl
}
createApp(App).mount('#app')
```

### ❌ Bad: Use a non-null assertion before mounting Vue

```ts
document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href = iconUrl
createApp(App).mount('#app')
```

## 🧐 Real world examples

- [`main.ts`](../src/main.ts).
- [`index.html`](../index.html).
