# Mi portfolio

Vue 3, TypeScript, Vite and Tailwind CSS 4. The design reference is [Ángel Luis Creator](https://angelluiscreator.com/).

Run `npm ci` and `npm run dev` for development. `npm run build` runs vue-tsc and produces the static site in dist. Use `npm run preview` to serve that build. Configure a fallback to index.html for /trabajos on a static host.

## Verification

Run `npm run build`, `npm run lint` and `npm run format:check` to validate the project.
Run `npm test` to build and exercise the production site in headless Chrome. Playwright Core uses an installed Chrome browser, preferring Chrome Canary on macOS if present. Set `CHROME_CHANNEL=chrome` to select stable Chrome explicitly.

## Design

The Tailwind theme and local variable fonts are in [main.css](src/assets/main.css). The portrait switches from a side crop to a full-width crop below 900px. The content area is capped at 1440px with a gutter of clamp(18px, 4vw, 56px).

| Role                     | Value                                                                          |
| ------------------------ | ------------------------------------------------------------------------------ |
| Background and text      | `paper`, `ink`, `blue-slate`                                                   |
| Controls and links       | `icy-aqua`, `vanilla-cream`, `accent`                                          |
| Gradients and highlights | `light-blue`, `icy-aqua`, `powder-blush`                                       |
| Hero                     | Inter Tight 500, clamp(36px, 4.4vw, 84px), line height 1.02, tracking -0.045em |
| Mobile hero              | Inter Tight 500, min(9.4vw, 52px)                                              |
| Section headings         | Inter Tight 500, clamp(32px, 3.8vw, 72px)                                      |
| Captions                 | Geist Mono 400, 12px, tracking 0.02em                                          |
| Buttons                  | Inter 500, 14px, 40px high                                                     |
| Opening reveal           | 150ms delay, 1.3s expansion                                                    |
| Standard ease-out        | cubic-bezier(.22, 1, .36, 1)                                                   |

## Components

[App.vue](src/App.vue) composes the section components. The [UI library](src/components/ui) uses Vue single-file components with typed props and slots.

| Component       | Usage                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| UiActionPill    | Supply href for a link or type and a click handler for a button. The default slot supplies its label.                          |
| UiTabGroup      | Bind a numeric v-model and pass labels with name and short fields. The default slot renders the active panel.                  |
| UiAccordionList | Pass items with question, category and answer properties.                                                                      |
| UiVideoPlayer   | Pass a Video and key it by URL to reset playback when the selection changes.                                                   |
| UiSocialLinks   | Use compact for the social links in the hero and footer, or omit it to include the email link. |
| UiScrollScene   | Set height in svh. Its scoped slot receives progress from 0 to 1. The stops array supplies discrete frames for reduced motion. |

The floating navigation is in [SiteMenu.vue](src/components/layout/SiteMenu.vue). Section IDs and social links live in [portfolio.ts](src/data/portfolio.ts). Edit [pricing.ts](src/data/pricing.ts) for plans and [videos.ts](src/data/videos.ts) for the gallery. The featured stack and pricing slideshow reference video IDs, which also identify the matching MP4 and WebP files.

## Content and integrations

The portfolio includes sample pricing, metrics and imagery. MP4s still load from the reference host.

Configure the contact section in `.env.local` for development or set the variables in your hosting environment before building the site.

- `VITE_LINKEDIN_URL` and `VITE_GITHUB_URL` are the full URLs of your profiles. Each configured URL enables its button.
- `VITE_CONTACT_FORM_ENDPOINT` enables direct submission to a public form handler. Configure the handler to accept a form-encoded `POST` with `name`, `email` and `message`, deliver it to your inbox, and show a result or redirect back to the site.
- `VITE_CONTACT_EMAIL` enables email links. If only the email address is set, the form opens a draft in the visitor’s email app.

Optional links appear when their URLs are configured through `VITE_INSTAGRAM_URL`, `VITE_TIKTOK_URL`, `VITE_LEGAL_URL`, `VITE_PRIVACY_URL` and `VITE_COOKIES_URL`.
