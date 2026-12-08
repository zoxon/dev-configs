# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Package

`@zoxon/postcss-config` — shared PostCSS config. CommonJS, single file `src/index.js`. Exports a factory `getConfig(options)`, not a config object. Tests: `pnpm --filter @zoxon/postcss-config test` (`node --test`, with a mixin in `test/mixins`).

## Plugin order

`postcss-import` → `postcss-nested` → `postcss-mixins` → `postcss-sort-media-queries` → `autoprefixer` → `postcss-reporter`.

Order is significant: imports are inlined before nesting is flattened, and media queries are sorted after nesting.

## Usage

The `postcss.config.cjs` of a project calls the factory and passes `mixinsDir` pointing to the mixins of the project. The default `mixinsDir` resolves relative to this package and does not exist, so always pass the option.

Changes here affect every stylesheet of every project: run the tests, then `pnpm build` in a project.

## Gotchas

- `exports` exposes only `require`, so keep this package CJS. Do not convert to ESM.
- Plugins are loaded with `require()` on purpose; the shared ESLint config allows `require()` in a CommonJS package.
