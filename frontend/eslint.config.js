import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'

export default [
  { ignores: ['dist'] },
  js.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // ESLint can't tell that <NavBar /> uses the NavBar import, so skip capitalized names.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]' }],
      // We load data inside useEffect on purpose (see hooks/useApi.js).
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]
