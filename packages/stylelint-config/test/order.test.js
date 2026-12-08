// The order rules of the config, tested with the config itself: `order/order` (the blocks of a rule) and `order/properties-order` (the groups of `order-config.js`).
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import stylelint from 'stylelint'
import config from '../index.js'
import orderConfig from '../order-config.js'

/** The rules of `order/*` that the config reports for a piece of CSS. */
const lint = async (code) => {
  const { results } = await stylelint.lint({ code, codeFilename: 'test.css', config })

  return results[0].warnings.filter((warning) => warning.rule.startsWith('order/')).map((warning) => warning.rule)
}
const rule = (declarations) => `.a {\n${declarations.map((line) => `  ${line};`).join('\n')}\n}\n`
const first = (group) => `${group.properties[0]}: 0`

describe('the property groups of order-config.js', () => {
  const names = orderConfig.map((group) => group.groupName)

  test('go in this order: Special, Positioning, Box Model, Typography, Visual, Animation, Misc', () => {
    assert.deepEqual(names, ['Special', 'Positioning', 'Box Model', 'Typography', 'Visual', 'Animation', 'Misc'])
  })

  test('no property stands in two groups, and no empty line is allowed between groups', () => {
    const all = orderConfig.flatMap((group) => group.properties)

    assert.deepEqual(all.filter((name, index) => all.indexOf(name) !== index), [])

    for (const group of orderConfig) {
      assert.equal(group.emptyLineBefore, 'never', group.groupName)
    }
  })
})

describe('order/properties-order', () => {
  test('accepts a property of each group, in the order of the groups', async () => {
    const css = rule(['position: absolute', 'display: flex', 'color: red', 'list-style: none', 'transition: none', 'appearance: none'])

    assert.deepEqual(await lint(css), [])
  })

  test('refuses two properties of neighbouring groups in the wrong order (each pair)', async () => {
    const groups = orderConfig.filter((group) => group.groupName !== 'Special')

    for (let index = 0; index < groups.length - 1; index += 1) {
      const [before, after] = [groups[index], groups[index + 1]]

      assert.deepEqual(await lint(rule([first(before), first(after)])), [], `${before.groupName} then ${after.groupName}`)
      assert.deepEqual(await lint(rule([first(after), first(before)])), ['order/properties-order'], `${after.groupName} then ${before.groupName}`)
    }
  })

  test('follows the order inside a group, not the alphabet', async () => {
    assert.deepEqual(await lint(rule(['position: relative', 'top: 0', 'right: 0', 'bottom: 0', 'left: 0', 'z-index: 1'])), [])
    assert.deepEqual(await lint(rule(['position: relative', 'right: 0', 'top: 0'])), ['order/properties-order'])
    assert.deepEqual(await lint(rule(['position: relative', 'z-index: 1', 'top: 0'])), ['order/properties-order'])
  })

  test('allows no empty line between two groups', async () => {
    assert.deepEqual(await lint('.a {\n  position: absolute;\n\n  display: flex;\n}\n'), ['order/properties-order'])
  })
})

describe('order/order', () => {
  test('accepts custom properties, declarations, @media, and nested rules, in this order', async () => {
    const css = '.a {\n  --size: 1rem;\n  display: block;\n\n  @media (min-width: 600px) {\n    display: flex;\n  }\n\n  .b {\n    color: red;\n  }\n}\n'

    assert.deepEqual(await lint(css), [])
  })

  test('refuses a declaration before a custom property', async () => {
    assert.ok((await lint('.a {\n  display: block;\n  --size: 1rem;\n}\n')).includes('order/order'))
  })

  test('refuses a nested rule before a declaration', async () => {
    assert.ok((await lint('.a {\n  .b {\n    color: red;\n  }\n\n  display: block;\n}\n')).includes('order/order'))
  })

  test('refuses an @media before a declaration, and a nested rule before an @media', async () => {
    assert.ok((await lint('.a {\n  @media (min-width: 600px) {\n    display: flex;\n  }\n\n  display: block;\n}\n')).includes('order/order'))
    assert.ok((await lint('.a {\n  .b {\n    color: red;\n  }\n\n  @media (min-width: 600px) {\n    display: flex;\n  }\n}\n')).includes('order/order'))
  })
})
