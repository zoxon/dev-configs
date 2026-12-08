import { createRequire } from 'node:module'
import process from 'node:process'
import astro from './configs/astro.js'
import comments from './configs/comments.js'
import disables from './configs/disables.js'
import formatters from './configs/formatters.js'
import ignores from './configs/ignores.js'
import imports from './configs/imports.js'
import javascript from './configs/javascript.js'
import jsonc from './configs/jsonc.js'
import node from './configs/node.js'
import perfectionist from './configs/perfectionist.js'
import regexp from './configs/regexp.js'
import stylistic from './configs/stylistic.js'
import { createTestsConfig } from './configs/tests.js'
import typescript from './configs/typescript.js'
import unicorn from './configs/unicorn.js'
import vue, { createVueConfig } from './configs/vue.js'

/** True when the project that runs ESLint has the package. A project that has no Astro or Vue does not get their rules. */
const hasPackage = (name) => {
  try {
    createRequire(`${process.cwd()}/`).resolve(`${name}/package.json`)

    return true
  } catch {
    return false
  }
}

/**
 * The config for a project. Every part can be turned on or off; Astro and Vue follow the packages of the project.
 * The order matters: a later part overrides an earlier one, and `disables` stays last.
 * @param {{ astro?: boolean, vue?: boolean | object, tests?: boolean | { runner?: 'vitest' | 'node', vitest?: string[] }, jsonc?: boolean, formatters?: boolean }} [options]
 * @returns {import('eslint').Linter.Config[]}
 */
export const defineConfig = (options = {}) => {
  const useVue = options.vue ?? hasPackage('vue')

  return [
    ...ignores,
    ...javascript,
    ...comments,
    ...node,
    ...imports,
    ...perfectionist,
    ...unicorn,
    ...typescript,
    ...stylistic,
    ...regexp,
    ...((options.tests ?? true) ? createTestsConfig(options.tests === true ? {} : options.tests) : []),
    ...((options.astro ?? hasPackage('astro')) ? astro : []),
    ...(useVue === false ? [] : (useVue === true ? vue : createVueConfig(useVue))),
    ...((options.jsonc ?? true) ? jsonc : []),
    ...((options.formatters ?? true) ? formatters : []),
    ...disables,
  ]
}

export default defineConfig()

export { createVueConfig } from './configs/vue.js'
