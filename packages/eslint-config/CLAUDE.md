# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Package

`@zoxon/eslint-config` — a flat ESLint v10 config for TypeScript, Astro and Vue 3 projects, based on `antfu/eslint-config`. ESM (`"type": "module"`). It is published from this monorepo (see the root `CLAUDE.md`). A project spreads the default export (the array) and appends its own ignores, or calls `defineConfig({ vue, astro, tests, jsonc, formatters })`.

## Structure

`src/index.js` has `defineConfig(options)`, which concatenates arrays from `src/configs/*.js`; the default export is `defineConfig()`. Astro and Vue follow the packages of the project (`hasPackage`) unless an option says otherwise. One file per concern (javascript, typescript, astro, vue, unicorn, perfectionist, stylistic, imports, jsonc, tests, formatters, ...).

Order in `src/index.js` matters: later entries override earlier ones, and `disables` must stay last. Add new config files to the array explicitly — nothing is auto-discovered.

Each config object needs a unique `name` (e.g. `disables/scripts`).

## Commands

```bash
pnpm --filter @zoxon/eslint-config test        # node --test, the three files in test/ (fixtures in test/fixtures)
pnpm --filter @zoxon/eslint-config test:lint   # eslint . (formatting is done by the config itself, never by a standalone Prettier run)
pnpm --filter @zoxon/eslint-config inspect     # eslint --inspect-config
```

`tests` takes `{ runner: 'vitest' | 'node', vitest: ['packages/app/'] }`. Runner `node` (tests on `node:test`) turns the Vitest rules off for all test files except the folders in `vitest`. Default runner is `vitest`.

Rule changes affect every project that uses the config: run `pnpm lint` from the repo root afterwards.

## Gotchas

- **Updating `eslint-plugin-unicorn`:** run `pnpm --filter @zoxon/eslint-config review:unicorn`. It lists the new rules, and the rules that the plugin removed or deprecated. Enable a new rule only when it finds a real fault (a wrong result, a missed error, an unsafe call, dead code) and a fix is clear. Leave out a rule of taste (a name, a form, a style): the formatter and `@stylistic` own the style. Say in the commit which new rules you enabled, and why.
- `unicorn.js` is an explicit allowlist (written against `eslint-plugin-unicorn` v72; it loads on v79), not `recommended` plus opt-outs. A major update of the plugin turns nothing on by itself: add a new rule here after a review. The dependency is pinned to the major (`^79.0.0`); a rule that a new major removes or renames makes ESLint stop with "could not find rule", and the test `pnpm --filter @zoxon/eslint-config test` shows it.

- Plugins are `dependencies` of this package (a project that uses the config does not install them). `eslint`, `typescript`, `prettier`, `astro` and `vue` are peers. pnpm does not hoist, so a new plugin must be added here.
- `src/configs/vue.js` follows `antfu/eslint-config` (`src/configs/vue.ts`). When antfu changes it, compare the rule lists. The names of the plugins differ (`@stylistic/…`, `@typescript-eslint/…`, `node/…`).
- Formatting is done through `eslint-plugin-format` (`formatters.js`), not a standalone Prettier run.
- `ignores.js` reads `.gitignore` via `eslint-config-flat-gitignore`.
