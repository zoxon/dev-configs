import stylistic from '@stylistic/eslint-plugin'

const config = stylistic.configs.customize({
  flat: true,
  indent: 2,
  jsx: false,
  quotes: 'single',
  semi: false,
  arrowParens: true,
})

export default [
  {
    name: 'stylistic/rules',
    plugins: {
      ...config.plugins,
    },
    rules: {
      ...config.rules,
      'curly': ['error', 'all'],
      // A blank line stands around each block of code (a branch, a loop, a `try`, a `switch`, a function, a class) and before `return`.
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: ['block-like', 'function', 'class', 'multiline-expression', 'return', 'throw'] },
        { blankLine: 'always', prev: ['block-like', 'function', 'class', 'multiline-expression'], next: '*' },
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
        { blankLine: 'any', prev: ['import'], next: ['import'] },
        { blankLine: 'any', prev: ['case', 'default'], next: '*' },
      ],
      '@stylistic/brace-style': ['error', '1tbs', { allowSingleLine: false }],
      '@stylistic/operator-linebreak': [
        'error',
        'after',
        {
          overrides: {
            '|': 'before',
            '?': 'before',
            ':': 'before',
          },
        },
      ],
      '@stylistic/member-delimiter-style': ['error', {
        multiline: {
          delimiter: 'none',
          requireLast: false,
        },
        multilineDetection: 'brackets',
        overrides: {
          interface: {
            multiline: {
              delimiter: 'none',
              requireLast: false,
            },
          },
        },
        singleline: {
          delimiter: 'semi',
        },
      }],
      '@stylistic/quotes': ['error', 'single', { allowTemplateLiterals: 'always', avoidEscape: true }],
      '@stylistic/yield-star-spacing': ['error', { before: false, after: true }],
      '@stylistic/comma-dangle': [
        'error', {
          arrays: 'always-multiline',
          objects: 'always-multiline',
          imports: 'always-multiline',
          exports: 'always-multiline',
          functions: 'never',
        },
      ],
      '@stylistic/multiline-ternary': ['error', 'always-multiline'],
    },
  },
]
