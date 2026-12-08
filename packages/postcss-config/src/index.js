const path = require('node:path')

// https://nextjs.org/docs/advanced-features/customizing-postcss-config
const postcssReporterFormatter = require('postcss-reporter/lib/formatter')

module.exports = function getConfig(options) {
  const mixinsDirectory = options?.mixinsDir || path.join(__dirname, './src/assets/stylesheets/mixins')

  return {
    plugins: [
      require('postcss-import'),
      require('postcss-nested'),
      require('postcss-mixins')({
        mixinsDir: mixinsDirectory,
      }),
      require('postcss-sort-media-queries'),
      require('autoprefixer'),
      require('postcss-reporter')({
        clearReportedMessages: true,
        formatter: postcssReporterFormatter,
      }),
    ],
  }
}
