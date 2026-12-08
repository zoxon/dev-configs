// Vue 3 single-file components. Taken from `antfu/eslint-config` (src/configs/vue.ts, MIT): the rules of the flat presets `essential`, `strongly-recommended`
// and `recommended`, the block order, the casing rules, and the stylistic `vue/*` twins of the core rules. The script of a block is parsed by the TypeScript parser.
import parserTs from '@typescript-eslint/parser'
import { mergeProcessors } from 'eslint-merge-processors'
import pluginVue from 'eslint-plugin-vue'
import processorVueBlocks from 'eslint-processor-vue-blocks'
import parserVue from 'vue-eslint-parser'

const files = ['**/*.vue']

/** The rules of a list of flat configs, as one object. */
const rulesOf = (configs) => configs.map((config) => config.rules ?? {}).reduce((all, rules) => ({ ...all, ...rules }), {})

/**
 * @param {{ a11y?: boolean, overrides?: Record<string, unknown>, indent?: number, braceStyle?: string, sfcBlocks?: boolean | object }} [options]
 */
export const createVueConfig = (options = {}) => {
  const { overrides = {}, indent = 2, braceStyle = 'stroustrup', sfcBlocks = {} } = options

  return [
    {
      // This lets the Vue plugin work with auto imports (https://github.com/vuejs/eslint-plugin-vue/pull/2422).
      name: 'vue/setup',
      languageOptions: {
        globals: {
          computed: 'readonly',
          defineEmits: 'readonly',
          defineExpose: 'readonly',
          defineProps: 'readonly',
          onMounted: 'readonly',
          onUnmounted: 'readonly',
          reactive: 'readonly',
          ref: 'readonly',
          shallowReactive: 'readonly',
          shallowRef: 'readonly',
          toRef: 'readonly',
          toRefs: 'readonly',
          watch: 'readonly',
          watchEffect: 'readonly',
        },
      },
      plugins: { vue: pluginVue },
    },
    {
      name: 'vue/rules',
      files,
      languageOptions: {
        parser: parserVue,
        parserOptions: {
          ecmaFeatures: { jsx: true },
          extraFileExtensions: ['.vue'],
          parser: parserTs,
          sourceType: 'module',
        },
      },
      processor: sfcBlocks === false
        ? pluginVue.processors['.vue']
        : mergeProcessors([
            pluginVue.processors['.vue'],
            processorVueBlocks({ ...sfcBlocks, blocks: { styles: true, ...sfcBlocks.blocks } }),
          ]),
      rules: {
        ...pluginVue.configs.base.rules,
        ...rulesOf(pluginVue.configs['flat/essential']),
        ...rulesOf(pluginVue.configs['flat/strongly-recommended']),
        ...rulesOf(pluginVue.configs['flat/recommended']),

        // A component may use the return type that its props give, and `process` is a global of the browser build tools.
        'node/prefer-global/process': 'off',
        '@typescript-eslint/explicit-function-return-type': 'off',

        'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
        'vue/component-name-in-template-casing': ['error', 'PascalCase'],
        'vue/component-options-name-casing': ['error', 'PascalCase'],
        // Deprecated: `vue/block-order` replaces it.
        'vue/component-tags-order': 'off',
        'vue/custom-event-name-casing': ['error', 'camelCase'],
        'vue/define-macros-order': ['error', { order: ['defineOptions', 'defineProps', 'defineEmits', 'defineSlots'] }],
        'vue/dot-location': ['error', 'property'],
        'vue/dot-notation': ['error', { allowKeywords: true }],
        'vue/eqeqeq': ['error', 'smart'],
        'vue/html-indent': ['error', indent],
        'vue/html-quotes': ['error', 'double'],
        'vue/max-attributes-per-line': 'off',
        // These two add a line break inside an element, and a line break in an inline element is a space on the page: `Title</button>:` became `Title :`.
        'vue/multiline-html-element-content-newline': 'off',
        'vue/singleline-html-element-content-newline': 'off',
        'vue/multi-word-component-names': 'off',
        'vue/no-dupe-keys': 'off',
        'vue/no-empty-pattern': 'error',
        'vue/no-irregular-whitespace': 'error',
        'vue/no-loss-of-precision': 'error',
        'vue/no-restricted-syntax': ['error', 'DebuggerStatement', 'LabeledStatement', 'WithStatement'],
        'vue/no-restricted-v-bind': ['error', '/^v-/'],
        'vue/no-setup-props-reactivity-loss': 'off',
        'vue/no-sparse-arrays': 'error',
        'vue/no-unused-refs': 'error',
        'vue/no-useless-v-bind': 'error',
        'vue/no-v-html': 'off',
        'vue/object-shorthand': ['error', 'always', { avoidQuotes: true, ignoreConstructors: false }],
        'vue/prefer-separate-static-class': 'error',
        'vue/prefer-template': 'error',
        'vue/prop-name-casing': ['error', 'camelCase'],
        'vue/require-default-prop': 'off',
        'vue/require-prop-types': 'off',
        'vue/space-infix-ops': 'error',
        'vue/space-unary-ops': ['error', { nonwords: false, words: true }],

        // The stylistic twins of the core rules, for the expressions of a template.
        'vue/array-bracket-spacing': ['error', 'never'],
        'vue/arrow-spacing': ['error', { after: true, before: true }],
        'vue/block-spacing': ['error', 'always'],
        'vue/block-tag-newline': ['error', { multiline: 'always', singleline: 'always' }],
        'vue/brace-style': ['error', braceStyle, { allowSingleLine: true }],
        'vue/comma-dangle': ['error', 'always-multiline'],
        'vue/comma-spacing': ['error', { after: true, before: false }],
        'vue/comma-style': ['error', 'last'],
        'vue/html-comment-content-spacing': ['error', 'always', { exceptions: ['-'] }],
        'vue/key-spacing': ['error', { afterColon: true, beforeColon: false }],
        'vue/keyword-spacing': ['error', { after: true, before: true }],
        'vue/object-curly-newline': 'off',
        'vue/object-curly-spacing': ['error', 'always'],
        'vue/object-property-newline': ['error', { allowAllPropertiesOnSameLine: true }],
        'vue/operator-linebreak': ['error', 'before'],
        'vue/padding-line-between-blocks': ['error', 'always'],
        'vue/quote-props': ['error', 'consistent-as-needed'],
        'vue/space-in-parens': ['error', 'never'],
        'vue/template-curly-spacing': 'error',

        ...overrides,
      },
    },
  ]
}

export default createVueConfig()
