// Runs ESLint in the working folder of the process, and prints the messages as JSON. `node lint-in-cwd.mjs <file> <code>`
import process from 'node:process'
import { ESLint } from 'eslint'
import { defineConfig } from '../src/index.js'

const [file, code] = process.argv.slice(2)
const eslint = new ESLint({ cwd: process.cwd(), overrideConfigFile: true, overrideConfig: defineConfig({ vue: false, astro: true, formatters: true }) })
const [result] = await eslint.lintText(code, { filePath: `${process.cwd()}/${file}` })

process.stdout.write(`${JSON.stringify(result.messages.map((message) => `${message.ruleId}: ${message.message.slice(0, 40)}`))}\n`)
