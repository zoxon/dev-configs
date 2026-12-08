# zoxon-configs

Shared lint configs for my projects. One repository, two packages. They are not published to npm.

| Package | Folder | For |
| --- | --- | --- |
| `@zoxon/eslint-config` | `packages/eslint-config` | ESLint 10 flat config: TypeScript, Vue 3, Astro. Based on antfu/eslint-config. |
| `@zoxon/stylelint-config` | `packages/stylelint-config` | Stylelint 18 config: CSS, Vue 3, Astro. |

## Use in a project

Install from Git. Pin a tag or a commit.

```json
{
  "devDependencies": {
    "@zoxon/eslint-config": "github:zoxon/zoxon-configs#v1.0.0&path:packages/eslint-config",
    "@zoxon/stylelint-config": "github:zoxon/zoxon-configs#v1.0.0&path:packages/stylelint-config"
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

Put only what is specific to the project below the shared config. Do not copy rules from here.

## Work on the configs

```bash
pnpm install
pnpm verify   # eslint, stylelint and the tests of both packages
```

Each package has a `CLAUDE.md` with its rules of work. A change of a rule needs a test in the same commit.
