# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`dev-configs` holds the shared lint configs of my projects. It is a pnpm monorepo (`pnpm-workspace.yaml`) of three packages. Each package has its own `CLAUDE.md`; read it before you change that package.

| Package | Folder | Published |
| --- | --- | --- |
| `@zoxon/eslint-config` | `packages/eslint-config` | ready for npm, not published yet |
| `@zoxon/stylelint-config` | `packages/stylelint-config` | ready for npm, not published yet |
| `@zoxon/postcss-config` | `packages/postcss-config` | no (`private`) |

The repository lints itself with its own configs (`eslint.config.js`, `stylelint.config.js`).

## Commands

```sh
pnpm install
pnpm lint       # eslint .
pnpm lint:css   # stylelint
pnpm fix        # eslint --fix and stylelint --fix (the only way to format; no standalone Prettier)
pnpm test       # tests of every package (node:test)
pnpm verify     # all three
```

Use Node 24 (`.nvmrc`).

## Rules

- A change of a rule needs a test in the same commit. Fixtures live in each package's `test/fixtures`; they break the rules on purpose.
- A rule that is only a matter of taste stays off. Turn a rule on when it finds a real fault, and say why in the commit.
- A project that uses the configs must not copy rules from here. It appends its own rules below the shared config.
- Commit format: short imperative title, body optional (max 3 lines). Never push without being asked.
- Never commit `node_modules`, secrets or tokens.

## Publishing

Never run `npm publish` or `pnpm publish` unless asked in the same message. A publish is public and cannot be fully undone.

Before a release:

1. `pnpm verify` passes on Node 24.
2. `npm pack --dry-run` in each package shows only `src` (or `index.js`, `tailwind.js` and `order-config.js`), `package.json`, `LICENSE`. No `test/`, no `CLAUDE.md`.
3. The version in `package.json` is raised, and the tag `vX.Y.Z` is made on the release commit.
4. The release is made by the owner: `npm login`, then `pnpm publish --access public` in the package folder (needs the one-time code).

`@zoxon/postcss-config` has `private: true`. Remove it only when the package should be published.
