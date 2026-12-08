import { defineConfig } from '@zoxon/eslint-config'

// The configs lint themselves. Their tests run on `node:test`.
export default [
  ...defineConfig({ vue: true, astro: false, tests: { runner: 'node' } }),
  {
    name: 'repo/ignores',
    // The fixtures break the rules on purpose.
    ignores: ['packages/*/test/fixtures/**'],
  },
]
