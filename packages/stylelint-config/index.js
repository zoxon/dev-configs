import { fileURLToPath } from 'node:url'
import orderConfig from './order-config.js'

// Stylelint looks for a custom syntax from the project that runs it, and a project that does not install `postcss-html` would fail.
// The path is resolved from this package, so the project needs nothing but this config.
const postcssHtml = fileURLToPath(import.meta.resolve('postcss-html'))

export default {
  extends: [
    /**
     * The standard shareable config for Stylelint.
     * @see https://github.com/stylelint/stylelint-config-standard
     */
    'stylelint-config-standard',

    /**
     * A shareable Stylelint config for linting Astro (.astro) files
     * @see https://github.com/mattpfeffer/stylelint-config-astro
     */
    'stylelint-config-astro',
  ],

  plugins: ['stylelint-order'],

  rules: {
    // Ordering rules
    'order/order': [
      'custom-properties', // Custom properties (e. g., --property: 10px;)
      'dollar-variables', // Dollar variables (e. g., $variable)
      { type: 'at-rule', name: 'include' }, // Include at-rules (e. g., @include name)
      'declarations', // CSS declarations (e. g., display: block)
      { type: 'at-rule', name: 'mixin' }, // Mixin at-rules (e. g., @mixin name)
      { type: 'at-rule', name: 'media' }, // Media at-rules (e. g., @media screen and (min-width: 600px))
      'rules', // Nested rules (e. g., a { span {} })
    ],
    'order/properties-order': orderConfig,
    'order/properties-alphabetical-order': null,

    // The classes that a library sets (`ProseMirror-focused`, `ProseMirror-gapcursor`) keep the case of the library.
    'selector-class-pattern': ['^([a-z0-9_-]+|ProseMirror-[a-zA-Z-]+)$', { resolveNestedSelectors: true }],
    // The states of a component (`:hover`, `:focus-visible`, `:disabled`) come in the order of their meaning, and a move to satisfy this rule changes how the cascade resolves them.
    'no-descending-specificity': null,
    'at-rule-no-unknown': [true, { ignoreAtRules: ['mixin', 'define-mixin'] }],
    'at-rule-prelude-no-invalid': [true, { ignoreAtRules: ['mixin', 'define-mixin'] }],
    'value-keyword-case': ['lower', { camelCaseSvgKeywords: true }],
    'media-feature-range-notation': 'prefix',
  },

  overrides: [
    {
      // `stylelint-config-astro` names the syntax as a string, which a project without `postcss-html` cannot resolve.
      files: ['*.astro', '**/*.astro', '*.html', '**/*.html'],
      customSyntax: postcssHtml,
    },
    {
      /**
       * Vue single-file components: the styles are read out of the file with `postcss-html`.
       * `:deep()`, `:slotted()` and `:global()` are the pseudo-classes of scoped styles, and `v-bind()` is the function that gives a value from the script.
       * @see https://github.com/ota-meshi/postcss-html
       */
      files: ['*.vue', '**/*.vue'],
      customSyntax: postcssHtml,
      rules: {
        'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['deep', 'global', 'slotted'] }],
        'selector-pseudo-element-no-unknown': [true, { ignorePseudoElements: ['v-deep', 'v-global', 'v-slotted'] }],
        'function-no-unknown': [true, { ignoreFunctions: ['v-bind'] }],
        // The checker of values does not know what `v-bind()` gives.
        'declaration-property-value-no-unknown': [true, { ignoreProperties: { '/.+/': [String.raw`/v-bind\(/`] } }],
      },
    },
  ],
}
