# Mi portfolio

Vue 3, TypeScript, Vite and Tailwind CSS 4. The [Contours desktop design](https://www.figma.com/design/TFhuyt6oD4FGn9QqVciOaM/Portfolio?node-id=101-3909) defines the six sections and their transitions.

Run `npm ci` and `npm run dev` for development. `npm run build` runs vue-tsc and produces the static site in dist. Use `npm run preview` to serve that build.

## Verification

Run `npm run build`, `npm run lint` and `npm run format:check` to validate the project.
Run `npm test` to build and exercise the production site in headless Chrome. Playwright Core uses an installed Chrome browser, preferring Chrome Canary on macOS if present. Set `CHROME_CHANNEL=chrome` to select stable Chrome explicitly.

## Design

[App.vue](src/App.vue) renders the chapters in normal document flow with native anchors. [main.css](src/assets/main.css) defines the palette, type and scroll-linked motion. Each panel owns its view timeline. A `pinned` panel holds its stage while the scroll advances. Elements with `.on-pin` play their keyframes on the compositor between `--begin` and `--end`. [useParallax.ts](src/composables/useParallax.ts) drives the same keyframes in browsers without CSS view timelines. Reduced motion disables the effects and removes the extra scroll distance.

[SplashScreen.vue](src/components/layout/SplashScreen.vue) opens the site with the [monogram](https://www.figma.com/design/TFhuyt6oD4FGn9QqVciOaM/Portfolio?node-id=121-5228). Its frame unwinds clockwise in 900 ms, then the screen fades into Home. It appears once per session, and a click or any key skips it. Links to a section and reduced motion go straight to the content.

[SiteMenu.vue](src/components/layout/SiteMenu.vue) is the only menu. It scrolls away with Home and returns as a fixed bar with the CV once the page has moved 20% of the screen. On the way back, the bar slides out before Home shows its menu again. [useSiteBar.ts](src/composables/useSiteBar.ts) switches both states and marks the current section. The bar measures `--bar`, and each section starts its content below that height.

[RidgeLayers.vue](src/components/ui/RidgeLayers.vue) splits a mountain SVG into six ridges and gives each one a `--near` depth from 0 to 1 that scenes use for parallax. Scenes light the ridges and fill the valleys with fog through `--lit`, `--shadow` and `--mist`. [LivingWave.vue](src/components/ui/LivingWave.vue) bends a wave contour with the shared clock in [useSwell.ts](src/composables/useSwell.ts). Scrolling pushes the waves, raises them and thickens their foam, then they settle into a slow swell. Only waves on screen are redrawn. [useOpening.ts](src/composables/useOpening.ts) drives the dawn behind the phrase, then enlarges its letters until they leave the screen and uncover the title of About behind them. `--rest` in [OpeningSequence.vue](src/components/sections/OpeningSequence.vue) then holds About still for reading before the wave.

[WaveCrossing.vue](src/components/sections/WaveCrossing.vue) breaks a wave over About and uncovers Experience behind it. In [ProjectsSection.vue](src/components/sections/ProjectsSection.vue), two swells rise under the personal projects and night falls. Each card follows its own view timeline, so the list grows without new scroll distances, and its button opens [ProjectDetail.vue](src/components/sections/ProjectDetail.vue). Each detail has its own address, `#proyecto-<slug>`, which can be shared. Back closes it, and Next project replaces the address instead of adding one. [SiteFooter.vue](src/components/layout/SiteFooter.vue) then brings the sunrise. With reduced motion, the projects are a static list, Contact shows a fixed dawn and the wave is removed.

The wave and the last ridges are painted on one 2D canvas each. [useCanvasScene.ts](src/composables/useCanvasScene.ts) limits their pixel density, caches the scroll geometry and rests outside the viewport. [scenery.ts](src/utils/scenery.ts) reads the exported contours.

[ExperienceTrail.vue](src/components/sections/ExperienceTrail.vue) uses the start year from each job to select the matching exports in [contours](src/assets/contours/) and coordinates in [waves.ts](src/data/waves.ts). Scrolling through the sticky career section morphs the six SVG layers continuously and selects each milestone in order. Year buttons jump to the corresponding stop. With reduced motion, they select a milestone in place. The JA monogram and a button in Home open Quick Overview, and the portrait switches between work and outdoor photos.

In [AboutSection.vue](src/components/sections/AboutSection.vue), See more opens the rest of the biography. The page grows inside the opening scene, and closing the text scrolls by the same distance to keep the button in view.

Links to a section open it in a window that grows from the menu over the current view, so the scenes in between do not flash past. [useSectionWindow.ts](src/composables/useSectionWindow.ts) does it with a view transition. With reduced motion, or in browsers without view transitions, those links jump. Only Scroll to explore scrolls smoothly, and only for the mouse or touch. Presses last 140 ms, hovers 160 to 200 ms, state changes up to 400 ms and dialogs up to 420 ms. Every dialog shares `.overlay-panel` in [main.css](src/assets/main.css), sets its own `--away`, `--shrink` or `--veil`, and closes faster than it opens. With reduced motion, they fade in place.

## Search engines

The scenes need a browser, so [vite.prerender.ts](vite.prerender.ts) writes what crawlers read without running JavaScript. On each build, it renders [PlainPage.vue](src/prerender/PlainPage.vue) inside `#app` with the data of the site, and Vue replaces it on mount. Only visitors without JavaScript see it. The same step adds the structured data from [index.ts](src/prerender/index.ts), `robots.txt` and `sitemap.xml`.

`VITE_SITE_URL` in [.env](.env) is the public address, without a trailing slash. The canonical link, the social tags, the structured data and the sitemap use it, so change it there when the site gets its own domain.

[vercel.json](vercel.json) selects the Vite preset, which answers unknown addresses with [404.html](public/404.html) and a 404 status.

## Loading

[vercel.json](vercel.json) lets browsers keep `/assets/` for a year, because Vite changes the name of a file when its content changes. Fonts keep their names, so browsers check them again after a day. Rename a font to replace it sooner.

Geist Mono only has the characters of Western European languages, punctuation and arrows. Export it again with more characters before writing a heading in another alphabet. The paths in [contours](src/assets/contours/) keep one decimal, a tenth of a pixel on a 1440px screen. Round new exports the same way, because their text is part of the JavaScript.

## Add a project

1. Create `src/assets/projects/<slug>/` with `preview.webp`. The card and the top of the detail crop it to about 16:10 from the top edge. `desktop.webp` (16:10) and `mobile.webp` (about 9:19) are optional and appear further down in the detail.
2. Add an entry with the same `slug` to [projects.ts](src/data/projects.ts). The order of the array is the order on the page. The card shows the first three `technologies`, and the links appear when `site` or `source` have a URL.

## Content and integrations

Configure the profile and contact sections in `.env.local` for development or set the variables in your hosting environment before building the site.

- `VITE_LINKEDIN_URL` and `VITE_GITHUB_URL` are the full URLs of your profiles. LinkedIn also appears in About.
- `VITE_CV_URL` enables the download in Home, the fixed menu, About, Contact and Quick Overview. [.env](.env) sets it to the PDF in Vercel Blob, and `.env.local` or the hosting environment can override it. Keep `?download=1` in Blob URLs because browsers ignore the `download` attribute on links to other origins. Without the variable, Home and the menu hide the button. Other unconfigured links appear as inactive labels.
- `VITE_CONTACT_FORM_ENDPOINT` enables direct submission to a public form handler. Configure the handler to accept a form-encoded `POST` with `name`, `email` and `message`. The form requests JSON and stays on the page. Return a 2xx response on acceptance and an error status on failure. Cross-origin handlers must allow the site origin via CORS so the browser can confirm acceptance. The footer form confirms acceptance by the handler. Delivery to an inbox depends on the provider.
- `VITE_CONTACT_EMAIL` enables email links. When both an address and an endpoint are present, the form is a secondary action. Without either contact variable, visitors can write and copy a message locally. The site does not send it.

Optional links appear when their URLs are configured through `VITE_INSTAGRAM_URL`, `VITE_TIKTOK_URL`, `VITE_LEGAL_URL`, `VITE_PRIVACY_URL` and `VITE_COOKIES_URL`.
