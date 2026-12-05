import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import models from './public/media/models/list.json' with { type: 'json' }
import { ROUTES } from './src/world/routes.ts'

// Each build has an id so a page a cache kept can find its newer build (main.ts).
const BUILD = Date.now().toString(36)
// A board keeps its browser cache entry across deploys until its packed GLB changes.
const modelFiles = Object.fromEntries(models.map(({ id, file }) => {
  const bytes = readFileSync(new URL(`./public/media/models/${file}`, import.meta.url))
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
  return [id, `${file}?v=${hash}`]
}))
export default defineConfig({
  define: { __BUILD__: JSON.stringify(BUILD), __MODEL_FILES__: JSON.stringify(modelFiles) },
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
        this.emitFile({ type: 'asset', fileName: 'boring/index.html', source: entry.source }) // the plain page's own address
        for (const [id, slugs] of Object.entries(ROUTES))
          for (const path of new Set([id, ...slugs]))
            this.emitFile({ type: 'asset', fileName: `${path}/index.html`, source: entry.source })
      },
    },
  }],
})
