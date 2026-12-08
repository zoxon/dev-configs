import parserTs from '@typescript-eslint/parser'
import * as parserAstro from 'astro-eslint-parser'
import pluginAstro from 'eslint-plugin-astro'
import globals from 'globals'

export default [
  {
    name: 'astro/setup',
    plugins: {
      astro: pluginAstro,
    },
  },
  {
    name: 'astro/rules',
    files: ['*.astro', '**/*.astro'],
    languageOptions: {
      globals: pluginAstro.environments.astro.globals,
      parser: parserAstro,

      // The script of Astro components uses ESM.
      parserOptions: {
        extraFileExtensions: ['.astro'],
        parser: parserTs,
      },
      sourceType: 'module',
    },
    processor: 'astro/client-side-ts',
    rules: {
      // use recommended rules
      'astro/missing-client-only-directive-value': 'error',
      'astro/no-conflict-set-directives': 'error',
      'astro/no-deprecated-astro-canonicalurl': 'error',
      'astro/no-deprecated-astro-fetchcontent': 'error',
      'astro/no-deprecated-astro-resolve': 'error',
      'astro/no-deprecated-getentrybyslug': 'error',
      'astro/no-set-html-directive': 'off',
      'astro/no-unused-define-vars-in-style': 'error',
      'astro/semi': 'off',

      // Stylistic rules
      '@stylistic/indent': 'off',
      '@stylistic/jsx-closing-tag-location': 'off',
      '@stylistic/jsx-one-expression-per-line': 'off',
      '@stylistic/no-multiple-empty-lines': 'off',
      '@stylistic/operator-linebreak': 'off',
    },
  },
  {
    // Define the configuration for `<script>` tag.
    // Script in `<script>` is assigned a virtual file name with the `.js` extension.
    name: 'astro/rules/script/javascript',
    files: ['**/*.astro/*.js', '*.astro/*.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
      sourceType: 'module',
    },
    rules: {
      'unicorn/prefer-global-this': 'off',
    },
  },
  {
    // Define the configuration for `<script>` tag when using `client-side-ts` processor.
    // Script in `<script>` is assigned a virtual file name with the `.ts` extension.
    name: 'astro/rules/script/typescript',
    files: ['**/*.astro/*.ts', '*.astro/*.ts'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
      parser: parserTs,
      sourceType: 'module',
      parserOptions: {
        project: null,
      },
    },
    rules: {
      'unicorn/prefer-global-this': 'off',
    },
  },
]
