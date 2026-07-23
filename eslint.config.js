import js from '@eslint/js';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default [
  { ignores: ['dist/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      // catch bez tela je namerno na više mesta (interni Spline API-ji,
      // best-effort fallback-ovi) — komentar u bloku objašnjava zašto
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  // mora poslednji: gasi ESLint pravila koja bi se sudarila sa Prettier-om
  prettier,
];
