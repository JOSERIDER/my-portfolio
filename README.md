# Mi portfolio

Vue 3, TypeScript, Vite and Tailwind CSS 4. The Field Notes design uses the [desktop](https://www.figma.com/design/TFhuyt6oD4FGn9QqVciOaM/Portfolio?node-id=40-4328) and [mobile](https://www.figma.com/design/TFhuyt6oD4FGn9QqVciOaM/Portfolio?node-id=58-4251) layouts.

Run `npm ci` and `npm run dev` for development. `npm run build` runs vue-tsc and produces the static site in dist. Use `npm run preview` to serve that build.

## Verification

Run `npm run build`, `npm run lint` and `npm run format:check` to validate the project.
Run `npm test` to build and exercise the production site in headless Chrome. Playwright Core uses an installed Chrome browser, preferring Chrome Canary on macOS if present. Set `CHROME_CHANNEL=chrome` to select stable Chrome explicitly.

## Design

[main.css](src/assets/main.css) defines the charcoal surface, warm white text, six-stop signature gradient, and local Inter and Geist Mono fonts. Below 900px the layout stacks the portrait and moves the skills list under the landscape.

[UiScrollScene.vue](src/components/ui/UiScrollScene.vue) owns the sticky stage, anchor positions and career stops. [App.vue](src/App.vue) coordinates the transitions in viewport heights. The first 4.35 viewport heights cover Home through About. The foreground ridge reveals Approach by 25%, the phrase holds until 50%, then the entire phrase scales from its center to fill the viewport. The letters fade into charcoal at 80% and the profile starts to appear at 83%. The portrait keeps its final dimensions and the biography fades in slightly later. [MountainScene.vue](src/components/ui/MountainScene.vue) interpolates the same [SVG contours](src/data/ridges.ts) between Experience, Skills and Contact. Keep the year coordinates in [ExperienceTrail.vue](src/components/sections/ExperienceTrail.vue) aligned with the career peak when editing the artwork.

Reduced motion and short viewports use ordinary document flow. Select a year to read the corresponding entry. Select the JA monogram for Quick Overview. `#enfoque` lands on the readable phrase and `#sobre-mi` goes directly to the profile.

## Content and integrations

Configure the profile and contact sections in `.env.local` for development or set the variables in your hosting environment before building the site.

- `VITE_LINKEDIN_URL` and `VITE_GITHUB_URL` are the full URLs of your profiles. LinkedIn also appears in About.
- `VITE_CV_URL` enables the download in About and Quick Overview. For a PDF in `public/cv.pdf`, use `/cv.pdf`. Unconfigured links appear as inactive labels.
- `VITE_CONTACT_FORM_ENDPOINT` enables direct submission to a public form handler. Configure the handler to accept a form-encoded `POST` with `name`, `email` and `message`. The form requests JSON and stays on the page. Return a 2xx response on acceptance and an error status on failure. Cross-origin handlers must allow the site origin via CORS so the browser can confirm acceptance. The footer form confirms acceptance by the handler. Delivery to an inbox depends on the provider.
- `VITE_CONTACT_EMAIL` enables email links. If only the email address is set, the form opens a draft in the visitor’s email app. Without either contact variable, visitors can copy the message locally. The site does not send it.

Optional links appear when their URLs are configured through `VITE_INSTAGRAM_URL`, `VITE_TIKTOK_URL`, `VITE_LEGAL_URL`, `VITE_PRIVACY_URL` and `VITE_COOKIES_URL`.
