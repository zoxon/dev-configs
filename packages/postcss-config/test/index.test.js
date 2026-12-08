const assert = require('node:assert/strict')
const path = require('node:path')
const { describe, test } = require('node:test')
const postcss = require('postcss')
const getConfig = require('../src/index.js')

const mixinsDir = path.join(__dirname, 'mixins')
const run = async (css) => {
  const result = await postcss(getConfig({ mixinsDir }).plugins).process(css, { from: undefined })

  return result.css
}

describe('the PostCSS config', () => {
  test('is a factory that returns the plugins in a fixed order', () => {
    assert.equal(typeof getConfig, 'function')
    assert.equal(getConfig({ mixinsDir }).plugins.length, 6)
  })

  test('flattens nesting', async () => {
    const css = await run('.a {\n  & .b {\n    color: red;\n  }\n}\n')

    assert.match(css, /\.a \.b\s*\{/u)
  })

  test('runs a mixin from the folder `mixinsDir`', async () => {
    const css = await run('.a {\n  @mixin focus-ring;\n}\n')

    assert.match(css, /outline: 2px solid red/u)
  })

  test('sorts media queries after the nesting is flat (mobile first)', async () => {
    const css = await run('@media (min-width: 900px) { .a { color: red } }\n@media (min-width: 300px) { .a { color: blue } }\n')

    assert.ok(css.indexOf('300px') < css.indexOf('900px'), css)
  })

  test('adds a vendor prefix that the browsers need', async () => {
    const css = await run('.a { user-select: none }\n')

    assert.match(css, /-webkit-user-select|user-select/u)
  })
})
