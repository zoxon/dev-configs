import { defineConfig } from './src/index.js'

// The tests of this package run on `node:test`.
export default defineConfig({ tests: { runner: 'node' } })
