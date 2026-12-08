import pluginVitest from '@vitest/eslint-plugin'

const GLOB_TESTS = [
  '**/__tests__/**/*.?([cm])[jt]s?(x)',
  '**/*.spec.?([cm])[jt]s?(x)',
  '**/*.test.?([cm])[jt]s?(x)',
  '**/*.bench.?([cm])[jt]s?(x)',
  '**/*.benchmark.?([cm])[jt]s?(x)',
  // The helpers that tests of other packages share (a contract suite) are test code, too.
  '**/testing/**/*.?([cm])[jt]s?(x)',
]

/**
 * The rules for test files. The runner decides which rules apply:
 * - `vitest` (default): the rules of `@vitest/eslint-plugin`.
 * - `node`: the tests run on `node:test`. No Vitest rule applies, because they would rewrite `node:test` to `vitest`.
 * Files that match `vitest` (globs) always use the Vitest rules, so a monorepo can mix both.
 * @param {{ runner?: 'vitest' | 'node', vitest?: string[] }} [options]
 * @returns {import('eslint').Linter.Config[]}
 */
export const createTestsConfig = (options = {}) => {
  const { runner = 'vitest', vitest = [] } = options
  const vitestRules = {
    'vitest/consistent-test-it': ['error', { fn: 'it', withinDescribe: 'it' }],
    'vitest/no-identical-title': 'error',
    'vitest/no-import-node-test': 'error',
    'vitest/prefer-hooks-in-order': 'error',
    'vitest/prefer-lowercase-title': 'error',
  }

  return [
    {
      name: 'test/setup',
      plugins: { vitest: pluginVitest },
    },
    {
      name: 'test/rules',
      files: GLOB_TESTS,
      rules: {
        'node/prefer-global/process': 'off',

        '@typescript-eslint/explicit-function-return-type': 'off',

        '@typescript-eslint/no-explicit-any': 0,
        'unicorn/no-null': 0,
        // A test prints what it measured.
        'no-console': 'off',
        // A test reads a value and checks it in one line: `(await page.count())`. A test helper sits in the test and uses its context.
        'unicorn/no-await-expression-member': 'off',
        'unicorn/consistent-function-scoping': 'off',
        'no-empty': 0,
      },
    },
    ...(runner === 'vitest'
      ? [{ name: 'test/vitest', files: GLOB_TESTS, rules: vitestRules }]
      : (vitest.length > 0
          ? [{ name: 'test/vitest', files: GLOB_TESTS.flatMap((glob) => vitest.map((dir) => `${dir.replace(/\/$/u, '')}/${glob}`)), rules: vitestRules }]
          : [])),
  ]
}

export default createTestsConfig()
