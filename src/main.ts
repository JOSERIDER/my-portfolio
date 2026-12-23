import './assets/main.css'
import favicon from './assets/branding/ja.svg?raw'

import { createApp } from 'vue'
import App from './App.vue'

// A standalone SVG cannot inherit the document's Tailwind variables.
const faviconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
if (faviconLink) {
  const theme = getComputedStyle(document.documentElement)
  const icon = favicon.replace(/var\((--color-[\w-]+)\)/g, (_, token) =>
    theme.getPropertyValue(token),
  )
  faviconLink.href = `data:image/svg+xml,${encodeURIComponent(icon)}`
}

createApp(App).mount('#app')

// Let the browser resolve initial fragments and restore scroll before smoothing in-page links.
window.addEventListener(
  'pageshow',
  () => {
    requestAnimationFrame(() => document.documentElement.classList.add('ready'))
  },
  { once: true },
)
