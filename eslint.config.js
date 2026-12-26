import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist/**', '.local/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js', 'server/**/*.js', 'tests/**/*.mjs', 'vite.config.js'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.browser, ...globals.node } },
    rules: { 'no-unused-vars': ['error', { args: 'none' }] },
  },
  { files: ['tests/**/*.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
]
