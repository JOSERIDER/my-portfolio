# Mi portfolio

Vue 3, TypeScript, Vite and Tailwind CSS 4. The [Contours desktop design](https://www.figma.com/design/TFhuyt6oD4FGn9QqVciOaM/Portfolio?node-id=101-3909) defines the six sections and their transitions.

Run `npm ci` and `npm run dev` for development. `npm run build` runs vue-tsc and produces the static site in dist. Use `npm run preview` to serve that build.

## Verification

Run `npm run build`, `npm run lint` and `npm run format:check` to validate the project.
Run `npm test` to build and exercise the production site in headless Chrome. Playwright Core uses an installed Chrome browser, preferring Chrome Canary on macOS if present. Set `CHROME_CHANNEL=chrome` to select stable Chrome explicitly.

## Design

[App.vue](src/App.vue) renders the chapters in normal document flow with native anchors. [main.css](src/assets/main.css) defines the palette, type and scroll-linked motion. Each panel owns its view timeline. A `pinned` panel holds its stage while the scroll advances. Elements with `.on-pin` play their keyframes on the compositor between `--begin` and `--end`. [useParallax.ts](src/composables/useParallax.ts) drives the same keyframes in browsers without CSS view timelines. Reduced motion disables the effects and removes the extra scroll distance.

[RidgeLayers.vue](src/components/ui/RidgeLayers.vue) splits a mountain SVG into six ridges and gives each one a `--near` depth from 0 to 1 that scenes use for parallax. Scenes light the ridges and fill the valleys with fog through `--lit`, `--shadow` and `--mist`. [LivingWave.vue](src/components/ui/LivingWave.vue) bends a wave contour with the shared clock in [useSwell.ts](src/composables/useSwell.ts). Scrolling pushes the waves, raises them and thickens their foam, then they settle into a slow swell. Only waves on screen are redrawn. [useOpening.ts](src/composables/useOpening.ts) drives the dawn behind the phrase, then enlarges its letters until they leave the screen and uncover the title of About behind them.

[WaveCrossing.vue](src/components/sections/WaveCrossing.vue) breaks a wave over About and uncovers Experience behind it. In [SkillsSection.vue](src/components/sections/SkillsSection.vue), each group of technologies rises as a relief from a sea of lines. A wave carries it away and leaves the next one, and the sea ends as a range of mountains. [SiteFooter.vue](src/components/layout/SiteFooter.vue) then brings the sunrise. With reduced motion, Skills is a static list, Contact shows a fixed dawn and the wave is removed.

The wave and the last ridges are painted on one 2D canvas each, and the relief on a WebGL 2 canvas. [useCanvasScene.ts](src/composables/useCanvasScene.ts) limits their pixel density, caches the scroll geometry and rests outside the viewport. [scenery.ts](src/utils/scenery.ts) reads the exported contours, and [relief.ts](src/utils/relief.ts) holds the shaders and sets the words from `portfolio.ts`. Without WebGL 2, Skills is the same static list as with reduced motion.

[ExperienceTrail.vue](src/components/sections/ExperienceTrail.vue) uses the start year from each job to select the matching exports in [contours](src/assets/contours/) and coordinates in [waves.ts](src/data/waves.ts). Scrolling through the sticky career section morphs the six SVG layers continuously and selects each milestone in order. Year buttons jump to the corresponding stop. With reduced motion, they select a milestone in place. The JA monogram opens Quick Overview and the portrait switches between work and outdoor photos.

## Content and integrations

Configure the profile and contact sections in `.env.local` for development or set the variables in your hosting environment before building the site.

- `VITE_LINKEDIN_URL` and `VITE_GITHUB_URL` are the full URLs of your profiles. LinkedIn also appears in About.
- `VITE_CV_URL` enables the download in About and Quick Overview. For a PDF in `public/cv.pdf`, use `/cv.pdf`. Unconfigured links appear as inactive labels.
- `VITE_CONTACT_FORM_ENDPOINT` enables direct submission to a public form handler. Configure the handler to accept a form-encoded `POST` with `name`, `email` and `message`. The form requests JSON and stays on the page. Return a 2xx response on acceptance and an error status on failure. Cross-origin handlers must allow the site origin via CORS so the browser can confirm acceptance. The footer form confirms acceptance by the handler. Delivery to an inbox depends on the provider.
- `VITE_CONTACT_EMAIL` enables email links. When both an address and an endpoint are present, the form is a secondary action. Without either contact variable, visitors can write and copy a message locally. The site does not send it.

Optional links appear when their URLs are configured through `VITE_INSTAGRAM_URL`, `VITE_TIKTOK_URL`, `VITE_LEGAL_URL`, `VITE_PRIVACY_URL` and `VITE_COOKIES_URL`.
