import { defineConfig } from 'vite'
import { ROUTES } from './src/world/routes'

// Each build has an id so a page a cache kept can find its newer build (main.ts).
const BUILD = Date.now().toString(36)
export default defineConfig({
  define: { __BUILD__: JSON.stringify(BUILD) },
  build: { rollupOptions: { input: { main: 'index.html', how: 'how/index.html' } } },
  plugins: [{
    name: 'project-pages',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD }) })
        // Pages has one 404 for the whole domain. Give each route its own copy of this build's entry.
        const entry = bundle['index.html']
        if (entry?.type !== 'asset') this.error('Missing built index.html for project pages')
        for (const [id, slugs] of Object.entries(ROUTES))
          for (const path of new Set([id, ...slugs]))
            this.emitFile({ type: 'asset', fileName: `${path}/index.html`, source: entry.source })
      },
    },
  }],
})
