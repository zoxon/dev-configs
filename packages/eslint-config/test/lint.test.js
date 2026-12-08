import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import { defineConfig } from '../src/index.js'

const cwd = fileURLToPath(new URL('fixtures/', import.meta.url))

/** The rule ids that the config reports for a fixture. */
const lint = async (options, file) => {
  const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: defineConfig({ formatters: false, ...options }) })
  const [result] = await eslint.lintFiles([file])

  return result.messages.map((message) => message.ruleId ?? 'parse-error')
}

describe('the Vue 3 part (taken from antfu/eslint-config)', () => {
  test('a clean component with <script setup lang="ts"> has no problem', async () => {
    assert.deepEqual(await lint({ vue: true, astro: false }, 'good.vue'), [])
  })

  test('reports the rules of the Vue presets, the block order, the macros order, and the style of the script', async () => {
    const rules = await lint({ vue: true, astro: false }, 'bad.vue')

    for (const rule of ['vue/require-v-for-key', 'vue/html-quotes', 'vue/mustache-interpolation-spacing', 'vue/block-order', 'vue/define-macros-order', '@stylistic/semi', '@stylistic/quotes', 'no-var']) {
      assert.ok(rules.includes(rule), `${rule} is missing in ${rules.join(', ')}`)
    }
  })

  test('with `vue: false` a .vue file is not a Vue file for the config', async () => {
    assert.ok((await lint({ vue: false, astro: false }, 'good.vue')).includes('parse-error'))
  })

  test('the options of the Vue part reach the rules', async () => {
    const rules = await lint({ vue: { overrides: { 'vue/block-order': 'off' } }, astro: false }, 'bad.vue')

    assert.ok(!rules.includes('vue/block-order'))
    assert.ok(rules.includes('vue/define-macros-order'))
  })
})

describe('the rules of unicorn that stay on by hand', () => {
  test('unicorn/no-thenable: an object or a class with a `then` method is refused (an `await` would call it)', async () => {
    const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: defineConfig({ vue: false, astro: false, formatters: false }) })
    const [result] = await eslint.lintText('export const a = { then() { return 1 } }\n', { filePath: `${cwd}thenable.ts` })

    assert.ok(result.messages.some((message) => message.ruleId === 'unicorn/no-thenable'))
  })
})

describe('the white space in a template', () => {
  test('a one-line element is not forced to break (a break in an inline element shows as a space)', async () => {
    const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: defineConfig({ vue: true, astro: false, formatters: false }) })
    const code = '<script lang="ts" setup>\nconst a = 1\n</script>\n\n<template>\n  <p><b>{{ a }}</b>:</p>\n</template>\n'
    const [result] = await eslint.lintText(code, { filePath: `${cwd}ws.vue` })

    assert.deepEqual(result.messages.map((message) => message.ruleId).filter((id) => id?.includes('content-newline')), [])
  })
})

describe('the blank lines between blocks of code', () => {
  test('a blank line is needed before a block, and after a block or a group of declarations', async () => {
    const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: defineConfig({ vue: false, astro: false, formatters: false }) })
    const code = 'export const f = (a: number): number => {\n  const b = a\n  if (b) {\n    return 1\n  }\n  return 2\n}\n'
    const [result] = await eslint.lintText(code, { filePath: `${cwd}pad.ts` })

    assert.equal(result.messages.filter((message) => message.ruleId === '@stylistic/padding-line-between-statements').length, 2)
  })
})

describe('the rules that depend on the kind of file', () => {
  const defaults = { vue: true, astro: false, formatters: false }
  const run = async (file, code, options = defaults) => {
    const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: defineConfig(options) })
    const [result] = await eslint.lintText(code, { filePath: `${cwd}${file}` })

    return result.messages.map((message) => message.ruleId)
  }
  const awaitMember = 'export const f = async (): Promise<number> => (await Promise.resolve([1])).length\n'

  test('no-await-expression-member: refused in code, allowed in a test', async () => {
    assert.ok((await run('code.ts', awaitMember)).includes('unicorn/no-await-expression-member'))
    assert.ok(!(await run('code.test.ts', awaitMember)).includes('unicorn/no-await-expression-member'))
  })

  test('no-use-before-define: a function body may use a helper that is defined later (recursion), top-level code may not', async () => {
    const later = 'export const a = (): number => b()\nexport const b = (): number => 1\n'

    assert.ok(!(await run('x.ts', later)).some((rule) => rule?.includes('no-use-before-define')))
    assert.ok((await run('y.ts', 'export const a = b + 1\nconst b = 1\n')).some((rule) => rule?.includes('no-use-before-define')))
  })
})

describe('the test runner option', () => {
  const code = "import { test } from 'node:test'\n\ntest('Works', () => {})\n"
  const run = async (tests, file) => {
    const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: defineConfig({ vue: false, astro: false, formatters: false, tests }) })
    const [result] = await eslint.lintText(code, { filePath: `${cwd}${file}` })

    return result.messages.map((message) => message.ruleId).filter((id) => id?.startsWith('vitest/'))
  }

  test('the default runner (vitest) refuses node:test', async () => {
    assert.ok((await run(true, 'a.test.ts')).includes('vitest/no-import-node-test'))
  })

  test('runner node turns the Vitest rules off', async () => {
    assert.deepEqual(await run({ runner: 'node' }, 'a.test.ts'), [])
  })

  test('runner node keeps the Vitest rules in the folders that are listed', async () => {
    const tests = { runner: 'node', vitest: ['app'] }

    assert.ok((await run(tests, 'app/a.test.ts')).includes('vitest/no-import-node-test'))
    assert.deepEqual(await run(tests, 'other/a.test.ts'), [])
  })
})

describe('the other parts still work', () => {
  test('a TypeScript file and an Astro component are clean', async () => {
    assert.deepEqual(await lint({ vue: false, astro: true }, 'good.ts'), [])
    assert.deepEqual(await lint({ vue: false, astro: true }, 'good.astro'), [])
  })
})
