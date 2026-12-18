# Mi portfolio

Vue 3, TypeScript, Vite and Tailwind CSS 4. The design reference is [Ángel Luis Creator](https://angelluiscreator.com/).

Run `npm ci` and `npm run dev` for development. `npm run build` runs vue-tsc and produces the static site in dist. Use `npm run preview` to serve that build.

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

| Component     | Usage                                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| UiActionPill  | Supply href for a link or type and a click handler for a button. The default slot supplies its label.                 |
| UiSocialLinks | Use compact for the social links in the footer, or omit it to include the email link.                                 |
| UiScrollScene | Set the height and stops. The slot exposes scroll progress, the active stop index and a function to scroll to a stop. |

The floating navigation is in [SiteMenu.vue](src/components/layout/SiteMenu.vue). Section IDs, social links and career milestones live in [portfolio.ts](src/data/portfolio.ts).

## Content and integrations

Configure the hero and contact section in `.env.local` for development or set the variables in your hosting environment before building the site.

- `VITE_LINKEDIN_URL` and `VITE_GITHUB_URL` are the full URLs of your profiles. LinkedIn also appears in the hero.
- `VITE_CV_URL` enables the download in the hero, menu and quick overview. For a PDF in `public/cv.pdf`, use `/cv.pdf`. The hero, menu and quick overview show inactive labels for unconfigured links.
- `VITE_CONTACT_FORM_ENDPOINT` enables direct submission to a public form handler. Configure the handler to accept a form-encoded `POST` with `name`, `email` and `message`. The form requests JSON and stays on the page. Return a 2xx response on acceptance and an error status on failure. Cross-origin handlers must allow the site origin via CORS so the browser can confirm acceptance. The footer form confirms acceptance by the handler. Delivery to an inbox depends on the provider.
- `VITE_CONTACT_EMAIL` enables email links. If only the email address is set, the form opens a draft in the visitor’s email app. Without either contact variable, visitors can copy the message locally. The site does not send it.

Optional links appear when their URLs are configured through `VITE_INSTAGRAM_URL`, `VITE_TIKTOK_URL`, `VITE_LEGAL_URL`, `VITE_PRIVACY_URL` and `VITE_COOKIES_URL`.
