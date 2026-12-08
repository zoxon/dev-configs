// The order rules of the config, tested with the config itself: the order and the groups of imports, the order of the names in an import or an export,
// the order of the exports, and the order of the blocks and the macros of a Vue component.
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import { defineConfig } from '../src/index.js'

const cwd = fileURLToPath(new URL('fixtures/', import.meta.url))
const eslint = new ESLint({ cwd, overrideConfigFile: true, overrideConfig: defineConfig({ vue: true, astro: false, formatters: false }) })
const ORDER_RULES = /^(?:perfectionist\/|vue\/block-order$|vue\/define-macros-order$)/u

/** The order rules that the config reports for a piece of code. Other rules (unused names, style) are not the subject here. */
const lint = async (code, filePath) => {
  const [result] = await eslint.lintText(code, { filePath: `${cwd}${filePath}` })

  return result.messages.filter((message) => ORDER_RULES.test(message.ruleId ?? '')).map((message) => message.ruleId)
}
const ts = (lines) => lint(`${lines.join('\n')}\n`, 'order.ts')
const used = (names) => names.map((name) => `console.log(${name})`)

describe('perfectionist/sort-imports: the groups of the config', () => {
  test('accepts the order: type, builtin, external, parent and sibling, side effect', async () => {
    assert.deepEqual(await ts([
      "import type { Local } from './local'",
      "import type { Props } from 'vue'",
      "import { readFile } from 'node:fs'",
      "import { ref } from 'vue'",
      "import { parent } from '../parent'",
      "import { sibling } from './sibling'",
      "import './style.css'",
      ...used(['readFile', 'ref', 'parent', 'sibling']),
    ]), [])
  })

  test('puts every type import in the first group, whatever its source, ascending by path (the group `type` comes before `type-sibling`)', async () => {
    assert.deepEqual(await ts(["import type { Props } from 'vue'", "import type { Local } from './local'", ...used([])]), ['perfectionist/sort-imports'])
    assert.deepEqual(await ts(["import type { Local } from './local'", "import type { Props } from 'vue'"]), [])
  })

  test('refuses an external package before a built-in module', async () => {
    assert.deepEqual(await ts(["import { ref } from 'vue'", "import { readFile } from 'node:fs'", ...used(['ref', 'readFile'])]), ['perfectionist/sort-imports'])
  })

  test('refuses a type import after a value import', async () => {
    assert.deepEqual(await ts(["import { ref } from 'vue'", "import type { Props } from 'vue'", ...used(['ref'])]), ['perfectionist/sort-imports'])
  })

  test('refuses a local file before an external package, and a side-effect import before a local file', async () => {
    assert.deepEqual(await ts(["import { sibling } from './sibling'", "import { ref } from 'vue'", ...used(['sibling', 'ref'])]), ['perfectionist/sort-imports'])
    assert.deepEqual(await ts(["import './style.css'", "import { sibling } from './sibling'", ...used(['sibling'])]), ['perfectionist/sort-imports'])
  })

  test('puts a parent, a sibling and an index import in one group, so their order is natural and ascending by path', async () => {
    assert.deepEqual(await ts(["import { a } from '../a'", "import { b } from './b'", ...used(['a', 'b'])]), [])
    assert.deepEqual(await ts(["import { b } from './b'", "import { a } from '../a'", ...used(['a', 'b'])]), ['perfectionist/sort-imports'])
  })

  test('sorts the imports of a group naturally and ascending: file2 before file10', async () => {
    assert.deepEqual(await ts(["import { a } from './file2'", "import { b } from './file10'", ...used(['a', 'b'])]), [])
    assert.deepEqual(await ts(["import { b } from './file10'", "import { a } from './file2'", ...used(['a', 'b'])]), ['perfectionist/sort-imports'])
  })

  test('does not mind an empty line between the groups, or none (newlinesBetween: ignore)', async () => {
    const lines = ["import { readFile } from 'node:fs'", "import { ref } from 'vue'", ...used(['readFile', 'ref'])]

    assert.deepEqual(await ts(lines), [])
    assert.deepEqual(await ts([lines[0], '', ...lines.slice(1)]), [])
  })
})

describe('the order of names', () => {
  test('perfectionist/sort-named-imports: ascending and natural', async () => {
    assert.deepEqual(await ts(["import { a, b } from 'vue'", ...used(['a', 'b'])]), [])
    assert.deepEqual(await ts(["import { a2, a10 } from 'vue'", ...used(['a2', 'a10'])]), [])
    assert.deepEqual(await ts(["import { b, a } from 'vue'", ...used(['a', 'b'])]), ['perfectionist/sort-named-imports'])
    assert.deepEqual(await ts(["import { a10, a2 } from 'vue'", ...used(['a2', 'a10'])]), ['perfectionist/sort-named-imports'])
  })

  test('perfectionist/sort-named-exports: ascending and natural', async () => {
    assert.deepEqual(await ts(['const a = 1', 'const b = 2', 'export { a, b }']), [])
    assert.deepEqual(await ts(['const a = 1', 'const b = 2', 'export { b, a }']), ['perfectionist/sort-named-exports'])
  })

  test('perfectionist/sort-exports: the export statements go ascending by their source', async () => {
    assert.deepEqual(await ts(["export * from './a'", "export * from './b'"]), [])
    assert.deepEqual(await ts(["export * from './b'", "export * from './a'"]), ['perfectionist/sort-exports'])
  })
})

describe('the order of a Vue component', () => {
  const script = '<script lang="ts" setup>\nconst a = 1\nconsole.log(a)\n</script>\n'
  const template = '<template>\n  <p>x</p>\n</template>\n'
  const style = '<style>\np {\n  color: red;\n}\n</style>\n'

  test('vue/block-order: script, template, style', async () => {
    assert.deepEqual(await lint(`${script}\n${template}\n${style}`, 'order.vue'), [])
    assert.deepEqual(await lint(`${template}\n${script}\n${style}`, 'order.vue'), ['vue/block-order'])
    assert.deepEqual(await lint(`${script}\n${style}\n${template}`, 'order.vue'), ['vue/block-order'])
  })

  test('vue/define-macros-order: defineOptions, defineProps, defineEmits, defineSlots', async () => {
    const macros = (lines) => `<script lang="ts" setup>\n${lines.join('\n')}\n</script>\n\n${template}`
    const right = ['defineOptions({ name: "A" })', 'const props = defineProps<{ a: string }>()', 'const emit = defineEmits<{ change: [] }>()', 'defineSlots<{ default: () => unknown }>()', 'console.log(props, emit)']

    assert.deepEqual(await lint(macros(right), 'order.vue'), [])
    assert.deepEqual(await lint(macros([right[2], right[1], right[4]]), 'order.vue'), ['vue/define-macros-order'])
  })
})
