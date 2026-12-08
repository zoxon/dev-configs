import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import stylelint from 'stylelint'
import config from '../index.js'

const cwd = fileURLToPath(new URL('fixtures/', import.meta.url))

/** The rules that the config reports for a fixture. */
const lint = async (file) => {
  const { results } = await stylelint.lint({ files: [`${cwd}${file}`], config, configBasedir: cwd })

  return [...new Set((results[0]?.warnings ?? []).map((warning) => warning.rule))].toSorted()
}

describe('a project that has no postcss-html', () => {
  test('a .vue and an .astro file are linted from a folder with no node_modules', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'zoxon-stylelint-config-'))

    try {
      const code = '<template>\n  <p class="a">x</p>\n</template>\n\n<style scoped>\n.a {\n  color: red;\n}\n</style>\n'
      const { results } = await stylelint.lint({ code, codeFilename: path.join(dir, 'x.vue'), config, configBasedir: dir })

      assert.deepEqual(results[0].warnings.map((warning) => warning.text), [])

      const astro = '---\n---\n\n<p class="a">x</p>\n\n<style>\n  .a {\n    color: red;\n  }\n</style>\n'
      const astroResult = await stylelint.lint({ code: astro, codeFilename: path.join(dir, 'x.astro'), config, configBasedir: dir })

      assert.deepEqual(astroResult.results[0].warnings.map((warning) => warning.text), [])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('the rules that were relaxed', () => {
  const lintText = async (code) => {
    const { results } = await stylelint.lint({ code, codeFilename: `${cwd}inline.css`, config, configBasedir: cwd })

    return results[0].warnings.map((warning) => warning.rule)
  }

  test('no-descending-specificity does not ask to move a state before its base rule', async () => {
    const rules = await lintText('.a:hover:not(:disabled) {\n  color: red;\n}\n\n.a:disabled {\n  color: blue;\n}\n')

    assert.ok(!rules.includes('no-descending-specificity'), rules.join(', '))
  })

  test('a postcss-mixins at-rule (`@mixin 2xl`) is not an invalid media query', async () => {
    const rules = await lintText('.a {\n  @mixin 2xl {\n    color: red;\n  }\n}\n')

    assert.ok(!rules.includes('at-rule-prelude-no-invalid'), rules.join(', '))
  })

  test('the classes of ProseMirror keep their case, and the other classes stay in lower case', async () => {
    const rules = await lintText('.ProseMirror-focused {\n  color: red;\n}\n\n.fooBar {\n  color: red;\n}\n')

    assert.deepEqual(rules.filter((rule) => rule === 'selector-class-pattern'), ['selector-class-pattern'])
  })
})

describe('the stylelint config, with Vue 3', () => {
  test('a clean CSS file has no problem', async () => {
    assert.deepEqual(await lint('good.css'), [])
  })

  test('a clean .vue file with :deep, :slotted, :global and v-bind has no problem', async () => {
    assert.deepEqual(await lint('good.vue'), [])
  })

  test('the style block of a .vue file follows the rules of the config: the class pattern and the order of the properties', async () => {
    const rules = await lint('bad.vue')

    assert.ok(rules.includes('selector-class-pattern'), rules.join(', '))
    assert.ok(rules.includes('order/properties-order'), rules.join(', '))
  })
})
