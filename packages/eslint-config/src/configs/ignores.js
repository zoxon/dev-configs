import gitignore from 'eslint-config-flat-gitignore'

const GLOBAL_EXCLUDE = [
  '**/node_modules',
  '**/dist',
  '**/package-lock.json',
  '**/yarn.lock',
  '**/pnpm-lock.yaml',
  '**/bun.lockb',

  '**/.astro',
  '**/output',
  '**/coverage',
  '**/temp',
  '**/.temp',
  '**/tmp',
  '**/.tmp',
  '**/.history',
  '**/.vitepress/cache',
  '**/.nuxt',
  '**/.next',
  '**/.svelte-kit',
  '**/.vercel',
  '**/.changeset',
  '**/.idea',
  '**/.cache',
  '**/.output',
  '**/.vite-inspect',
  '**/.yarn',
  '**/vite.config.*.timestamp-*',

  '**/CHANGELOG*.md',
  '**/*.min.*',
  '**/LICENSE*',
  '**/__snapshots__',
  '**/auto-import?(s).d.ts',
  '**/components.d.ts',
  '**/fixtures/**',
]

export default [
  // .gitignore support for ESLint Flat Config.
  gitignore({
    strict: false,
  }),

  // Global ignores, the .eslintignore not supported by ESLint Flat Config.
  {
    name: 'global/ignores',
    ignores: [...GLOBAL_EXCLUDE],
  },
]
