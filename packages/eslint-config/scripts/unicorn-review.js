// After an update of `eslint-plugin-unicorn`: lists what the allowlist in `src/configs/unicorn.js` does not cover, so each new rule can be reviewed.
// `pnpm --filter @zoxon/eslint-config review:unicorn`. The script changes nothing.
import pluginUnicorn from 'eslint-plugin-unicorn'
import config from '../src/configs/unicorn.js'

const allowed = new Set(Object.keys(config.find((part) => part.name === 'unicorn/rules')?.rules ?? {}).map((name) => name.replace(/^unicorn\//u, '')))
const rules = Object.entries(pluginUnicorn.rules)
const fresh = rules.filter(([name, rule]) => !allowed.has(name) && rule.meta?.deprecated !== true)
const gone = [...allowed].filter((name) => !(name in pluginUnicorn.rules))
const deprecated = rules.filter(([name, rule]) => allowed.has(name) && rule.meta?.deprecated === true)

console.log(`New rules, not in the allowlist (${fresh.length}):`)

for (const [name, rule] of fresh) {
  console.log(`  ${name}${rule.meta?.fixable ? ' (fixable)' : ''}: ${rule.meta?.docs?.description ?? ''}`)
}

console.log(`\nIn the allowlist, but not in the plugin any more (${gone.length}): ${gone.join(', ') || 'none'}`)
console.log(`In the allowlist, but deprecated (${deprecated.length}): ${deprecated.map(([name]) => name).join(', ') || 'none'}`)
