import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'

export default [
  { ignores: ['dist/**', '.node-runtime/**', '.npm-cache/**', '.playwright-cli/**', 'output/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['src/**/*.{ts,tsx}'], rules: reactHooks.configs.recommended.rules, plugins: { 'react-hooks': reactHooks } },
]
