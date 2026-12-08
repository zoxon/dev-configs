import { fileURLToPath } from 'node:url'
import format from 'eslint-plugin-format'

// Prettier loads a plugin by name from the project that runs ESLint, and a project that does not install the plugin would get "Failed to format the code" for every Astro file.
// The path is resolved from this package, so the project needs nothing but this config.
const pluginAstroPath = fileURLToPath(import.meta.resolve('prettier-plugin-astro'))

// @see https://prettier.io/docs/en/options.html
const prettierOptions = {
  /**
   * Specify the line length that the printer will wrap on.
   * @default 120
   */
  printWidth: 120,
  /**
   * Specify the number of spaces per indentation-level.
   */
  tabWidth: 2,
  /**
   * Indent lines with tabs instead of spaces
   */
  useTabs: false,
  /**
   * Print semicolons at the ends of statements.
   */
  semi: false,
  /**
   * Use single quotes instead of double quotes.
   */
  singleQuote: true,
  /**
   * Print trailing commas wherever possible.
   * @values 'none' | 'es5' | 'all'
   */
  trailingComma: 'all',
  /**
   * How to handle whitespaces in HTML.
   * @values 'css' | 'strict' | 'ignore'
   * @default "css"
   */
  htmlWhitespaceSensitivity: 'strict',
  /**
   * Which end of line characters to apply.
   * @values 'auto' | 'lf' | 'crlf' | 'cr'
   * @default "lf"
   */
  endOfLine: 'auto',
  /**
   * By default, Prettier will wrap markdown text as-is since some services use a linebreak-sensitive renderer.
   * In some cases you may want to rely on editor/viewer soft wrapping instead, so this option allows you to opt out.
   * @values 'always' | 'never' | 'preserve'
   * @default "preserve"
   */
  proseWrap: 'never',
  /**
   * Control whether Prettier formats quoted code embedded in the file.
   * @default "auto"
   */
  embeddedLanguageFormatting: 'auto',
}

export default [
  {
    name: 'formatter/setup',
    plugins: {
      format,
    },
  },
  {
    name: 'formatter/css',
    files: ['**/*.css', '**/*.{p,post}css'],
    languageOptions: {
      parser: format.parserPlain,
    },
    rules: {
      'format/prettier': [
        'error',
        {
          ...prettierOptions,
          parser: 'css',
        },
      ],
    },
  },
  {
    name: 'formatter/html',
    files: ['**/*.htm?(l)'],
    languageOptions: {
      parser: format.parserPlain,
    },
    rules: {
      'format/prettier': [
        'error',
        {
          ...prettierOptions,
          parser: 'html',
        },
      ],
    },
  },
  {
    name: 'formatter/astro',
    files: ['**/*.astro'],
    languageOptions: {
      parser: format.parserPlain,
    },
    rules: {
      'format/prettier': [
        'error',
        {
          ...prettierOptions,
          parser: 'astro',
          plugins: [pluginAstroPath],
          astroCompressHTML: 'html',
        },
      ],
    },
  },
  {
    name: 'formatter/astro/disables',
    files: ['**/*.astro', '**/*.astro/*.ts'],
    rules: {
      '@stylistic/arrow-parens': 'off',
      '@stylistic/block-spacing': 'off',
      '@stylistic/comma-dangle': 'off',
      '@stylistic/indent': 'off',
      '@stylistic/no-multi-spaces': 'off',
      '@stylistic/quotes': 'off',
      '@stylistic/semi': 'off',
    },
  },
]
