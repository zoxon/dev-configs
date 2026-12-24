import { fileURLToPath } from 'node:url'

const atRules = ['mixin', 'define-mixin', 'theme', 'source', 'utility', 'variant', 'custom-variant', 'apply', 'reference', 'config', 'plugin']
// The checker of values does not know `--spacing()` and `--alpha()`.
const tailwindFunction = String.raw`/--(spacing|alpha)\(/`

export default {
  extends: [fileURLToPath(new URL('index.js', import.meta.url))],

  rules: {
    'at-rule-no-unknown': [true, { ignoreAtRules: atRules }],
    'at-rule-prelude-no-invalid': [true, { ignoreAtRules: atRules }],
    // Tailwind reads `@import 'tailwindcss'` as a string.
    'import-notation': 'string',
    // A theme key can hold `--`, for example `--text-sm--line-height`.
    'custom-property-pattern': '^[a-z][a-z0-9]*(--?[a-z0-9]+)*$',
    // `&` in `@utility` and `@custom-variant` points to the class that Tailwind makes.
    'nesting-selector-no-missing-scoping-root': [true, { ignoreAtRules: ['utility', 'custom-variant', 'variant'] }],
    'declaration-property-value-no-unknown': [true, { ignoreProperties: { '/.+/': [tailwindFunction] } }],
  },

  overrides: [
    {
      // The base config sets this rule again for `.vue` files.
      files: ['*.vue', '**/*.vue'],
      rules: {
        'declaration-property-value-no-unknown': [true, { ignoreProperties: { '/.+/': [String.raw`/v-bind\(/`, tailwindFunction] } }],
      },
    },
  ],
}
