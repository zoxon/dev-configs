# dev-configs

Shared lint configs for my projects. One repository, three packages. The ESLint and Stylelint packages are ready for npm (public, MIT) and are not published yet. The PostCSS package stays private.

| Package | Folder | For |
| --- | --- | --- |
| `@zoxon/eslint-config` | `packages/eslint-config` | ESLint 10 flat config: TypeScript, Vue 3, Astro. Based on antfu/eslint-config. |
| `@zoxon/stylelint-config` | `packages/stylelint-config` | Stylelint 18 config: CSS, Vue 3, Astro. |
| `@zoxon/postcss-config` | `packages/postcss-config` | PostCSS config: import, nesting, mixins, sorted media queries, autoprefixer. CommonJS. |

## Use in a project

After the first release, install from npm: `pnpm add -D @zoxon/eslint-config @zoxon/stylelint-config`.

Until then, install from Git. Pin a tag or a commit. The repository is private, so the machine needs access to it.

```json
{
  "devDependencies": {
    "@zoxon/eslint-config": "github:zoxon/dev-configs#v1.0.0&path:packages/eslint-config",
    "@zoxon/stylelint-config": "github:zoxon/dev-configs#v1.0.0&path:packages/stylelint-config",
    "@zoxon/postcss-config": "github:zoxon/dev-configs#v1.0.0&path:packages/postcss-config"
  }
}
```

`eslint.config.js`:

```js
import { defineConfig } from '@zoxon/eslint-config'

export default [
  ...defineConfig({ vue: true, astro: false, tests: { runner: 'vitest' } }),
  { ignores: ['dist/**'] },
]
```

`stylelint.config.js`:

```js
export default {
  extends: ['@zoxon/stylelint-config'],
}
```

A project with Tailwind 4 extends `@zoxon/stylelint-config/tailwind` instead.

`postcss.config.cjs`:

```js
const path = require('node:path')
const getConfig = require('@zoxon/postcss-config')

module.exports = getConfig({ mixinsDir: path.join(__dirname, 'src/assets/stylesheets/mixins') })
```

Put only what is specific to the project below the shared config. Do not copy rules from here.

## Work on the configs

```bash
pnpm install
pnpm verify   # eslint, stylelint and the tests of the three packages
pnpm fix      # eslint --fix and stylelint --fix
```

Each package has a `CLAUDE.md` with its rules of work. A change of a rule needs a test in the same commit.
