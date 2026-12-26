import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist/**', '.local/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js', 'server/**/*.js', 'tests/**/*.mjs', 'vite.config.js'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module' },
    rules: { 'no-unused-vars': ['error', { args: 'none' }] },
  },
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['server/**/*.js', 'vite.config.js'], languageOptions: { globals: globals.node } },
  { files: ['tests/**/*.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
]
