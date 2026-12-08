import { defineConfig } from '../src/index.js'

export default defineConfig({ vue: true, astro: false, formatters: false, tests: { runner: 'node' } })
