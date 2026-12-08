import { configs } from 'eslint-plugin-regexp'

const config = configs['flat/recommended']

export default [
  {
    name: 'regexp/rules',
    ...config,
  },
]
