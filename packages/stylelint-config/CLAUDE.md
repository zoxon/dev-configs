# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Package

`@zoxon/stylelint-config` — a Stylelint config for CSS, Astro and Vue 3. ESM (`"type": "module"`). A project uses it with `extends: ['@zoxon/stylelint-config']`. It is tested in this monorepo first and moves to its own repository later.

## Structure

- `index.js` — extends `stylelint-config-standard` + `stylelint-config-astro`, loads `stylelint-order`, overrides rules.
- `overrides` for `*.vue`: `postcss-html` reads the styles; `:deep`, `:global`, `:slotted` and `v-bind()` are known.
- `order-config.js` — grouped property order (Special, Positioning, ...) with `emptyLineBefore` per group. Used by `order/properties-order`; alphabetical order is disabled.

## Rules worth knowing

- Block order: custom properties → declarations → `@mixin` → `@media` → nested rules.
- `selector-class-pattern`: `^[a-z0-9_-]+$` (lowercase, no camelCase), checked on resolved nested selectors.
- `@mixin` / `@define-mixin` are allowed at-rules (postcss-mixins).
- `media-feature-range-notation: prefix` — use `min-width`/`max-width`, not `width >=`.

## Commands

Run from repo root: `pnpm lint:all:stylelint`. It auto-fixes `**/*.{vue,css,astro}`.

## Gotchas

- Stylelint and its plugins are in this package's `devDependencies`. Add new plugins here, not in the root.
- The package is ESM: use `import` and `export default`, with the `.js` extension in imports.
