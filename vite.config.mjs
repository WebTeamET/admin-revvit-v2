import { defineConfig, transformWithOxc } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

const src = path.resolve(import.meta.dirname, 'src')
const dirs = [
  'app',
  'api',
  'features',
  'ui',
  'components',
  'hooks',
  'lib',
  'utils',
  'constants',
  'assets',
  'styles',
]

// CRA allowed JSX in .js files; Vite 8 (Oxc) only parses JSX in .jsx/.tsx.
const jsxInJs = {
  name: 'jsx-in-js',
  enforce: 'pre',
  async transform(code, id) {
    if (!/\/src\/.*\.js$/.test(id.split('?')[0])) return null
    return transformWithOxc(code, id, {
      lang: 'jsx',
      jsx: { runtime: 'automatic' },
    })
  },
}

export default defineConfig({
  base: './',
  plugins: [jsxInJs, react()],
  envPrefix: 'REACT_APP_',
  server: { port: 3000 },
  build: { outDir: 'build' },
  resolve: {
    // jsconfig.json baseUrl "src" — absolute imports like 'features/...'
    alias: dirs.map((d) => ({
      find: new RegExp(`^${d}(?=/|$)`),
      replacement: `${src}/${d}`,
    })),
  },
  optimizeDeps: { rolldownOptions: { moduleTypes: { '.js': 'jsx' } } },
})
