import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import stylelint from 'stylelint'
import config from '../tailwind.js'

const cwd = fileURLToPath(new URL('fixtures/', import.meta.url))

const lint = async (code, codeFilename = 'inline.css') => {
  const { results } = await stylelint.lint({ code, codeFilename: `${cwd}${codeFilename}`, config, configBasedir: cwd })

  return results[0].warnings.map((warning) => warning.rule)
}

const tailwind = `@import 'tailwindcss';

@source '../src';

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --text-card--line-height: calc(var(--spacing) * 5);
}

@utility focus-ring {
  &:focus-visible {
    outline: 2px solid;
  }
}

.a {
  @apply flex gap-2;

  margin: --spacing(4);
  color: --alpha(var(--color-red-500) / 50%);
}
`

describe('the Tailwind 4 variant', () => {
  test('knows the syntax of Tailwind 4', async () => {
    assert.deepEqual(await lint(tailwind), [])
  })

  test('knows it in the style block of a .vue file', async () => {
    assert.deepEqual(await lint(`<style>\n${tailwind}</style>\n`, 'inline.vue'), [])
  })

  test('keeps the rules of the base config', async () => {
    const rules = await lint('@unknown x;\n\n.fooBar {\n  --badName: 1px;\n\n  color: #FFFFFF;\n}\n')

    for (const rule of ['at-rule-no-unknown', 'selector-class-pattern', 'custom-property-pattern', 'color-hex-length']) {
      assert.ok(rules.includes(rule), `${rule} in ${rules.join(', ')}`)
    }
  })
})
