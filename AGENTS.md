# Agent guide

This repository contains José Alvarez's portfolio. It is a static, single-page site built with Vue 3, TypeScript, Vite, and Tailwind CSS 4. Internal navigation uses HTML anchors. The Node version range in `package.json` is `^22.18.0 || >=24.12.0`.

## On each iteration

1. Start with the [conventions index](Docs/README.md) and read the pages relevant to the files or behavior you plan to change.
2. Write documentation in English and follow the [documentation guidelines](Docs/documentation-guidelines.md) when adding or updating convention pages.
3. Follow the existing project structure. Check references before creating, duplicating, or removing a component, asset, or dependency.
4. Review the diff against the relevant conventions and run the applicable checks. Preserve existing behavior except where the task calls for a change.

## Project structure

| Path                                        | Contents                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------- |
| `src/main.ts` and `src/App.vue`             | Application startup and page composition.                                    |
| `src/components/layout/`                    | Splash screen, floating navigation, and footer.                              |
| `src/components/sections/`                  | Introduction, experience, career trail, projects, and contact.               |
| `src/components/ui/`                        | Shared components for mountain and scroll scenes, buttons, and social links. |
| `src/composables/`                          | Scroll progress, scene drawing, and shared DOM listeners and observers.      |
| `src/data/portfolio.ts`                     | Section IDs, biography, work history, profiles, and contact configuration.   |
| `src/data/projects.ts`                      | Personal projects. Their images are in `src/assets/projects/<slug>/`.        |
| `src/data/waves.ts` and `src/data/stars.ts` | Coordinates of the exported wave layers and star tiles.                      |
| `src/assets/` and `public/fonts/`           | Global styles, theme, images, and local fonts.                               |
| `src/utils/`                                | Contours, canvas textures, math, and the reduced-motion preference.          |
| `src/prerender/` and `vite.prerender.ts`    | Plain HTML, structured data, and crawler files written on each build.        |
| `tests/portfolio.test.mjs`                  | Production build tests with Playwright Core and a local Chrome installation. |
| `Docs/`                                     | Project conventions and examples.                                            |

The `@/` alias points to `src/`. See the [project README](README.md#content-and-integrations) for contact and link environment variables.

## Commands

| Command                | Purpose                                             |
| ---------------------- | --------------------------------------------------- |
| `npm ci`               | Install dependencies from the lockfile.             |
| `npm run dev`          | Start the development server.                       |
| `npm run build`        | Check types and build the static site into `dist/`. |
| `npm run preview`      | Serve the local production build.                   |
| `npm run type-check`   | Check types with `vue-tsc`.                         |
| `npm run lint`         | Run ESLint.                                         |
| `npm run format:check` | Check formatting with Prettier.                     |
| `npm test`             | Build and run the tests in headless Chrome.         |

For frontend changes, run the build, lint, and format checks. Run browser tests when changing user flows, navigation, focus, scrolling, or animation. On macOS, the tests prefer Chrome Canary if installed. Use `CHROME_CHANNEL=chrome npm test` to select stable Chrome.
