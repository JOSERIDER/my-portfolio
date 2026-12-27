import { build, type Plugin, type ResolvedConfig, type Rolldown } from 'vite'
import vue from '@vitejs/plugin-vue'

/** Exports of `src/prerender/index.ts`, which belongs to the TypeScript project of the browser. */
interface Prerender {
  renderPage: () => Promise<string>
  describePage: (site: string) => object
}

/** Bundle the plain page for Node, with the same variables and asset names as the site. */
async function loadPrerender({ root, mode, define, resolve }: ResolvedConfig) {
  const { output } = (await build({
    root,
    mode,
    define,
    configFile: false,
    logLevel: 'warn',
    plugins: [vue()],
    resolve: { alias: resolve.alias },
    ssr: { noExternal: true },
    build: { ssr: 'src/prerender/index.ts', write: false },
  })) as Rolldown.RolldownOutput
  const code = Buffer.from(output[0].code).toString('base64')
  return (await import('data:text/javascript;base64,' + code)) as Prerender
}

/**
 * Write what crawlers read without running JavaScript: the content inside `#app`, which Vue
 * replaces on mount, the structured data, `robots.txt` and `sitemap.xml`.
 */
export function prerender(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    async transformIndexHtml(html) {
      const { describePage, renderPage } = await loadPrerender(config)
      const page = await renderPage()
      return {
        html: html.replace('<div id="app"></div>', () => `<div id="app">${page}</div>`),
        tags: [
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            // A "<" in the content could close the script.
            children: JSON.stringify(describePage(config.env.VITE_SITE_URL)).replace(
              /</g,
              '\\u003c',
            ),
            injectTo: 'head',
          },
        ],
      }
    },
    generateBundle() {
      const url = (path: string) => new URL(path, config.env.VITE_SITE_URL).href
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${url('/sitemap.xml')}\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${url('/')}</loc>
  </url>
</urlset>
`,
      })
    },
  }
}
