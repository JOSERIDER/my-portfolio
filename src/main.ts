import './assets/main.css'
import favicon from './assets/branding/ja.svg?raw'

import { createApp } from 'vue'
import App from './App.vue'

// A standalone SVG cannot inherit the document's Tailwind variables.
const theme = getComputedStyle(document.documentElement)
const icon = favicon.replace(/var\((--color-[\w-]+)\)/g, (_, token) =>
  theme.getPropertyValue(token),
)
document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href =
  `data:image/svg+xml,${encodeURIComponent(icon)}`

createApp(App).mount('#app')
