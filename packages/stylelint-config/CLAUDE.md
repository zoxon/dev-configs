# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Package

`@zoxon/stylelint-config` — a Stylelint config for CSS, Astro and Vue 3. ESM (`"type": "module"`). A project uses it with `extends: ['@zoxon/stylelint-config']`. It is published from this monorepo (see the root `CLAUDE.md`).

## Structure

- `index.js` — extends `stylelint-config-standard` + `stylelint-config-astro`, loads `stylelint-order`, overrides rules.
- `overrides` for `*.vue`: `postcss-html` reads the styles; `:deep`, `:global`, `:slotted` and `v-bind()` are known.
- `tailwind.js` — the `@zoxon/stylelint-config/tailwind` export. It extends `index.js` and adds the Tailwind 4 syntax.
- `order-config.js` — grouped property order (Special, Positioning, ...) with `emptyLineBefore` per group. Used by `order/properties-order`; alphabetical order is disabled.

## Rules worth knowing

- Block order: custom properties → declarations → `@mixin` → `@media` → nested rules.
- `selector-class-pattern`: `^[a-z0-9_-]+$` (lowercase, no camelCase), checked on resolved nested selectors.
- `@mixin` / `@define-mixin` are allowed at-rules (postcss-mixins).
- `media-feature-range-notation: prefix` — use `min-width`/`max-width`, not `width >=`.

## Commands

`pnpm lint:css` from the repo root checks `**/*.{css,vue}` (no auto-fix). `pnpm --filter @zoxon/stylelint-config test` runs the tests (`node --test`, fixtures in `test/fixtures`).

## Gotchas

- The plugins (`postcss-html`, `stylelint-config-standard`, `stylelint-config-astro`, `stylelint-order`) are `dependencies`: a project that uses the config does not install them. `stylelint` is a peer. Add a new plugin here, not in the root.
- The package is ESM: use `import` and `export default`, with the `.js` extension in imports.
