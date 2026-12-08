// The formatters (Prettier through ESLint) must work in a project that has none of the Prettier plugins: the config brings what it needs.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'

const dir = mkdtempSync(path.join(tmpdir(), 'zoxon-eslint-config-'))
// A new process in the empty folder: Prettier looks for its plugins from the working folder of the process, as it does in a project.
const script = fileURLToPath(new URL('lint-in-cwd.mjs', import.meta.url))
const lint = async (code, file) => JSON.parse(execFileSync(process.execPath, [script, file, code], { cwd: dir, encoding: 'utf8' }))

describe('the formatters, in a folder with no Prettier plugin', () => {
  test('an Astro file that is formatted well has no problem, and one that is not gets a diff from Prettier (not "Failed to format")', async () => {
    assert.deepEqual(await lint('---\nconst a = 1\n---\n\n<p>{a}</p>\n', 'ok.astro'), [])
    const problems = await lint('---\nconst a = 1\n---\n<p   class="x">{a}</p>\n', 'bad.astro')

    assert.ok(problems.length > 0)
    assert.ok(problems.every((problem) => problem.startsWith('format/prettier') && !problem.includes('Failed to format')), problems.join('; '))
  })

  test('a CSS file is formatted, too', async () => {
    assert.deepEqual(await lint('.a {\n  color: red;\n}\n', 'ok.css'), [])
    assert.ok((await lint('.a{color:red}\n', 'bad.css')).some((problem) => problem.startsWith('format/prettier')))
  })

  test('cleanup', () => {
    rmSync(dir, { recursive: true, force: true })
  })
})
